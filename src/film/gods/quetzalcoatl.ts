/**
 * 05 Servicios e integraciones — Quetzalcóatl: la serpiente emplumada sale de la tierra y se abre paso a través
 * de cinco anillos (REST, SOAP, Kafka, OpenAPI, Geotab). Cada anillo se enciende al cruzarlo y su cuerpo queda
 * como el bus que los une, con mensajes de luz que lo recorren.
 */
import { clamp01, lerp, PI, ramp as sq } from '../core/math';
import { backlight, embers, glowLabel, mist, orb } from '../render/fx';
import { blob, silhouette, spline, tf, type Pt, type Shapes } from '../render/rig';
import type { God } from './types';

const RIM = '#6FE0C0';
const RGB = '111,224,192';
const GROUND = 232;

/** Anillos de los servicios (arriba y abajo, alternos) y el camino de la serpiente, que pasa por todos. */
const NODES: Pt[] = [[-230, -70], [-115, 70], [0, -70], [115, 70], [230, -70]];
const HOLE = -300;
const PATH: Pt[] = [[HOLE, 360], [HOLE, 210], [HOLE + 15, 60], ...NODES, [266, -122], [276, -156]];

/** Muestreo del camino por longitud de arco (Catmull-Rom), calculado una vez. */
interface Track { pts: Pt[]; len: number[]; total: number; nodeAt: number[] }
const track: Track = (() => {
  const pts: Pt[] = [];
  const n = PATH.length;
  const get = (i: number) => PATH[Math.max(0, Math.min(n - 1, i))]!;
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < 40; k++) {
      const u = k / 40, u2 = u * u, u3 = u2 * u;
      const cr = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (3 * b - a - 3 * c + d) * u3);
      pts.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  pts.push(PATH[n - 1]!);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const nodeAt = NODES.map((nd) => {
    let best = 0;
    pts.forEach((p, i) => { if (Math.hypot(p[0] - nd[0], p[1] - nd[1]) < Math.hypot(pts[best]![0] - nd[0], pts[best]![1] - nd[1])) best = i; });
    return len[best]!;
  });
  return { pts, len, total: len[len.length - 1]!, nodeAt };
})();

/** Punto y ángulo del camino a la distancia `s`. */
function at(s: number): { x: number; y: number; a: number } {
  const { pts, len } = track;
  const c = Math.max(0, Math.min(track.total, s));
  let i = 1;
  while (i < len.length - 1 && len[i]! < c) i++;
  const a = pts[i - 1]!, b = pts[i]!;
  const k = (c - len[i - 1]!) / Math.max(1e-6, len[i]! - len[i - 1]!);
  return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

/** Pluma corta del lomo (unidad a lo largo de +x, punta redondeada). */
const PLUME: Pt[] = [[0, -0.3], [0.3, -0.5], [0.65, -0.5], [0.9, -0.36], [1.03, -0.12], [1.0, 0.06], [0.82, 0.22], [0.5, 0.36], [0.2, 0.36], [0, 0.26]];
const bodyPlume = (F: Shapes, out: Path2D[], x: number, y: number, ang: number, len: number, wid: number) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const p = spline(PLUME.map(([px, py]): Pt => [x + px * len * c - py * wid * s, y + px * len * s + py * wid * c]), true);
  F.push(p); out.push(p);
};

/** Pluma que se pinta aparte, de atrás adelante, para que tape el contorno de las de detrás. */
interface Layered { shape: Path2D; quill: Path2D }

/**
 * Pluma larga y curva: sale de (x, y) con ángulo `ang`, larga `len`, ancha `wid`, y se curva `bend` (fracción
 * del largo, hacia la normal). Añade la silueta a `F`, y la silueta y el cañón (línea central) a `layered`.
 */
function plume(F: Shapes, layered: Layered[], x: number, y: number, ang: number, len: number, wid: number, bend: number) {
  const c = Math.cos(ang), sn = Math.sin(ang);
  const W = (lx: number, ly: number): Pt => [x + lx * c - ly * sn, y + lx * sn + ly * c];
  const mid = (u: number): Pt => [u * len, bend * len * u * u];
  const L: Pt[] = [], R: Pt[] = [], C: Pt[] = [];
  for (let k = 0; k <= 8; k++) {
    const u = k / 8;
    const [cx, cy] = mid(u);
    const tx = len, ty = 2 * bend * len * u, tl = Math.hypot(tx, ty);
    const nx = -ty / tl, ny = tx / tl;
    // base estrecha, cuerpo ancho y punta redondeada (cuarto de elipse)
    const hw = wid * 0.5 * (u < 0.7 ? 0.3 + 0.7 * Math.sin((PI / 2) * Math.min(1, u / 0.45)) : Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.32) ** 2)));
    L.push(W(cx + nx * hw, cy + ny * hw)); R.push(W(cx - nx * hw, cy - ny * hw));
    if (u <= 0.85) C.push(W(cx, cy));
  }
  const [ex, ey] = mid(1.04);
  const shape = spline([...L, W(ex, ey), ...R.reverse()], true);
  F.push(shape);
  layered.push({ shape, quill: spline(C, false) });
}

/** Cabeza de perfil mirando a +x (unidad), con la mandíbula aparte para abrirla. */
const HEAD_UP: Pt[] = [[-0.7, -0.5], [0, -0.7], [0.45, -0.8], [0.8, -0.6], [1.4, -0.3], [1.62, -0.1], [1.5, 0.06], [1.15, 0.08], [0.3, 0.12], [-0.6, 0.36]];
const JAW: Pt[] = [[-0.4, 0.1], [0.5, 0.14], [1.25, 0.22], [1.2, 0.36], [0.5, 0.5], [-0.5, 0.46]];

/** Largo del cuerpo: la cola sigue en la tierra hasta el final (el cuerpo une todos los anillos). */
const BODY_LEN = track.total;

export const quetzalcoatl: God = ({ ctx, q, t, reduce, world, strings }) => {
  const em = sq(q, 0, 0.15);
  backlight(ctx, 0, -40, 460, RGB, 0.32 * em);
  sunStone(ctx, q, t, reduce, em);

  // La cabeza avanza por el camino con el scroll; el cuerpo la sigue.
  const head = lerp(120, track.total, sq(q, 0.06, 0.7));
  const tail = head - BODY_LEN;
  const lit = track.nodeAt.map((s) => head >= s + 18);

  // Anillos: la mitad de detrás antes que la serpiente, la de delante después (el cuerpo los atraviesa).
  const ring = (front: boolean) => NODES.forEach(([nx, ny], k) => {
    const on = lit[k]!, pulse = on ? (reduce ? 1 : 0.8 + 0.2 * Math.sin(t / 300 + k)) : 0;
    ctx.save(); ctx.globalAlpha *= em; ctx.lineWidth = on ? 3 : 2;
    ctx.strokeStyle = on ? `rgba(170,255,228,${pulse})` : `rgba(${RGB},0.3)`;
    if (on) { ctx.shadowColor = RIM; ctx.shadowBlur = 16; }
    ctx.beginPath(); ctx.ellipse(nx, ny, 11, 30, 0, front ? -PI / 2 : PI / 2, front ? PI / 2 : PI * 1.5); ctx.stroke();
    ctx.restore();
  });
  ring(false);

  // Serpiente, recortada por el suelo: sale de la tierra.
  ctx.save();
  ctx.beginPath(); ctx.rect(-2000, -2000, 4000, 2000 + GROUND); ctx.clip();
  serpent(ctx, head, tail, t, reduce, em);
  ctx.restore();

  ring(true);

  // Boca en la tierra por la que sale.
  ctx.save(); ctx.globalAlpha *= em; ctx.globalCompositeOperation = 'lighter';
  const hole = ctx.createRadialGradient(HOLE, GROUND, 0, HOLE, GROUND, 70);
  hole.addColorStop(0, `rgba(${RGB},0.45)`); hole.addColorStop(1, `rgba(${RGB},0)`);
  ctx.translate(0, GROUND); ctx.scale(1, 0.22); ctx.translate(0, -GROUND);
  ctx.fillStyle = hole; ctx.fillRect(HOLE - 70, GROUND - 70, 140, 140);
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= em; ctx.strokeStyle = `rgba(170,255,228,0.55)`; ctx.lineWidth = 2; ctx.shadowColor = RIM; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.ellipse(HOLE, GROUND, 34, 6, 0, 0, PI * 2); ctx.stroke();
  ctx.restore();

  // Mensajes que recorren el cuerpo (el bus) una vez enlazados los anillos.
  const linked = lit.filter(Boolean).length;
  if (linked > 1) {
    for (let i = 0; i < 4; i++) {
      const f = reduce ? (i + 0.5) / 4 : (t / 2600 + i / 4) % 1;
      const s = lerp(Math.max(tail, track.nodeAt[0]!), head - 40, f);
      const p = at(s);
      if (p.y < GROUND) orb(ctx, p.x, p.y, 3.5, '170,255,228', em * 0.9 * sq(linked, 1, 3));
    }
  }

  // Etiquetas de los servicios ya enlazados
  strings.serviceNodes.forEach((n, k) => {
    const [nx, ny] = NODES[k]!;
    const a = clamp01((head - track.nodeAt[k]! - 18) / 60);
    if (a <= 0) return;
    // la última, a la derecha del anillo: encima queda el penacho de la cabeza al final
    if (k === NODES.length - 1) glowLabel(ctx, n, nx + 22, ny + 4, '#D9FFF3', 14, 'left', a * em);
    else glowLabel(ctx, n, nx, ny + (ny < 0 ? -48 : 50), '#D9FFF3', 14, 'center', a * em);
  });

  embers(ctx, world.parts, q, t, reduce, '140,240,205', em * 0.4, 760, 0.3);
  mist(ctx, GROUND, 380, RGB, em);
};

/** Piedra del sol al fondo: anillos con marcas que giran despacio. */
function sunStone(ctx: CanvasRenderingContext2D, q: number, t: number, reduce: boolean, em: number) {
  ctx.save(); ctx.translate(0, -20); ctx.globalAlpha *= 0.4 * em;
  ctx.strokeStyle = `rgba(${RGB},0.22)`; ctx.lineWidth = 1.5;
  for (const r of [300, 262, 200]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, PI * 2); ctx.stroke(); }
  ctx.rotate(q * 0.6 + (reduce ? 0 : t / 40000));
  for (let k = 0; k < 20; k++) {
    ctx.rotate(PI / 10);
    ctx.strokeRect(-9, -292, 18, 22);
    ctx.beginPath(); ctx.moveTo(0, -258); ctx.lineTo(-12, -206); ctx.lineTo(12, -206); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}

function serpent(ctx: CanvasRenderingContext2D, head: number, tail: number, t: number, reduce: boolean, em: number) {
  const F: Shapes = [];
  const layered: Layered[] = [];
  const bodyEdges: Path2D[] = [];
  // Ondulación que recorre el cuerpo (nula en la cabeza, para que no tiemble al pasar por los anillos).
  const wob = (s: number) => (reduce ? 0 : Math.sin(s / 40 - t / 170) * 5 * clamp01((head - s) / 120));
  const radius = (s: number) => {
    const u = clamp01((head - s) / BODY_LEN);
    return 3 + 15 * Math.pow(1 - u, 0.55) * clamp01((head - s) / 26 + 0.55);
  };
  const N = 90;
  const left: Pt[] = [], right: Pt[] = [];
  const spine: Array<{ x: number; y: number; a: number; r: number; s: number }> = [];
  for (let i = 0; i <= N; i++) {
    const s = lerp(head - 14, Math.max(tail, -60), i / N);
    const p = at(s), r = radius(s), w = wob(s);
    const nx = -Math.sin(p.a), ny = Math.cos(p.a);
    const x = p.x + nx * w, y = p.y + ny * w;
    spine.push({ x, y, a: p.a, r, s });
    left.push([x - nx * r, y - ny * r]); right.push([x + nx * r, y + ny * r]);
  }
  F.push(spline([...left, ...right.reverse()], true));

  // Plumas del lomo (lado izquierdo de la marcha), hacia atrás, más grandes cerca de la cabeza.
  for (let s = head - 70; s > Math.max(tail, -60) + 30; s -= 30) {
    const p = at(s), r = radius(s), w = wob(s);
    const nx = -Math.sin(p.a), ny = Math.cos(p.a);
    bodyPlume(F, bodyEdges, p.x + nx * (w - r * 0.7), p.y + ny * (w - r * 0.7), p.a + PI - 0.75, 12 + r * 1.6, 5 + r * 0.25);
  }

  // Melena de plumas en el cuello: hileras a los dos lados, escalonadas como tejas y abiertas hacia atrás.
  for (let j = 2; j >= 0; j--) {
    const p = at(head - 18 - j * 15), r = radius(head - 18 - j * 15);
    const nx = -Math.sin(p.a), ny = Math.cos(p.a);
    for (const side of [-1, 1]) {
      plume(F, layered, p.x + nx * side * r * 0.5, p.y + ny * side * r * 0.5, p.a + PI - side * (0.85 - j * 0.15), 36 - j * 4, 12, -side * 0.12);
    }
  }

  // Cabeza y penacho: plumas que nacen a lo largo del cráneo, las de delante más erguidas y cortas.
  const h = at(head);
  const open = 0.18 + (reduce ? 0 : 0.08 * Math.sin(t / 400));
  const hs = 24;
  const ch = Math.cos(h.a), shh = Math.sin(h.a);
  const local = (lx: number, ly: number): Pt => [h.x + (lx * ch - ly * shh) * hs, h.y + (lx * shh + ly * ch) * hs];
  for (let i = 3; i >= 0; i--) {
    const [rx, ry] = local(0.45 - i * 0.36, -0.5);
    plume(F, layered, rx, ry, h.a + PI + 1.25 - i * 0.26, hs * (1.6 + i * 0.32), hs * 0.5, 0.16);
  }
  const headShapes = [spline(tf(HEAD_UP, h.x, h.y, hs, h.a), true), spline(tf(JAW, h.x - 0.4 * hs * ch, h.y - 0.4 * hs * shh, hs, h.a + open), true)];
  F.push(...headShapes);

  ctx.save(); ctx.globalAlpha *= em;
  silhouette(ctx, F, RIM, 16, -220, GROUND);
  // cañón de cada pluma (solo la línea central: los contornos cruzados ensucian)
  ctx.strokeStyle = `rgba(${RGB},0.38)`; ctx.lineWidth = 1.1;
  for (const p of bodyEdges) ctx.stroke(p);
  ctx.lineWidth = 1;
  // Penacho y melena: cada pluma tapa a las de detrás (relleno, contorno tenue y cañón); la cabeza, encima.
  const fill = ctx.createLinearGradient(0, -220, 0, GROUND);
  fill.addColorStop(0, '#13161E'); fill.addColorStop(0.55, '#08090D'); fill.addColorStop(1, '#030304');
  ctx.fillStyle = fill;
  for (const { shape, quill } of layered) {
    ctx.fill(shape);
    ctx.strokeStyle = `rgba(${RGB},0.42)`; ctx.stroke(shape);
    ctx.strokeStyle = `rgba(${RGB},0.3)`; ctx.stroke(quill);
  }
  for (const hp of headShapes) ctx.fill(hp);
  // Escamas: marcas tenues a lo largo del cuerpo.
  ctx.strokeStyle = `rgba(${RGB},0.16)`;
  for (let i = 4; i < spine.length - 2; i += 3) {
    const { x, y, a, r } = spine[i]!;
    ctx.beginPath(); ctx.arc(x, y, r * 0.8, a + PI / 2 - 0.9, a + PI / 2 + 0.9); ctx.stroke();
  }
  // Lengua bífida
  const tx = h.x + Math.cos(h.a + open / 2) * hs * 1.5, ty = h.y + Math.sin(h.a + open / 2) * hs * 1.5;
  const fl = reduce ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(t / 220));
  const ta = h.a + open / 2;
  ctx.strokeStyle = `rgba(170,255,228,0.8)`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(tx, ty);
  const mx = tx + Math.cos(ta) * 16 * fl, my = ty + Math.sin(ta) * 16 * fl;
  ctx.lineTo(mx, my); ctx.lineTo(mx + Math.cos(ta - 0.4) * 7 * fl, my + Math.sin(ta - 0.4) * 7 * fl);
  ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(ta + 0.4) * 7 * fl, my + Math.sin(ta + 0.4) * 7 * fl);
  ctx.stroke();
  ctx.restore();
  // Ojo almendrado, girado con la cabeza.
  const [ex, ey] = local(0.6, -0.32);
  ctx.save(); ctx.globalAlpha *= em; ctx.translate(ex, ey); ctx.rotate(h.a);
  ctx.fillStyle = '#D9FFF3'; ctx.shadowColor = '#D9FFF3'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.ellipse(0, 0, 5, 1.9, 0, 0, PI * 2); ctx.fill();
  ctx.restore();
}
