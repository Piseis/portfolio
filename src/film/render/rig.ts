/**
 * "Rig" orgánico de las siluetas. Las funciones de forma solo construyen Path2D en una lista `F`
 * (no dibujan); `silhouette` pinta la lista con luz de borde y relleno oscuro.
 */
import { lerp, PI, smoothstep } from '../core/math';

export type Pt = readonly [number, number];
export type Shapes = Path2D[];

/** Curva Catmull-Rom convertida a béziers que pasa por todos los puntos. */
export function spline(pts: readonly Pt[], closed: boolean): Path2D {
  const p = new Path2D();
  const n = pts.length;
  const get = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  p.moveTo(pts[0]![0], pts[0]![1]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    p.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
      p2[0], p2[1],
    );
  }
  if (closed) p.closePath();
  return p;
}

export const blob = (F: Shapes, pts: readonly Pt[]) => F.push(spline(pts, true));

/** Transforma una forma unitaria: escala `s`, giro `a`, espejo horizontal `flip` (-1) y traslación. */
export const tf = (pts: readonly Pt[], x: number, y: number, s: number, a = 0, flip = 1): Pt[] => {
  const c = Math.cos(a), si = Math.sin(a);
  return pts.map(([px0, py]) => {
    const px = px0 * flip;
    return [x + (px * c - py * si) * s, y + (px * si + py * c) * s] as const;
  });
};

/** Perfiles de grosor a lo largo de una extremidad: [posición 0..1, grosor relativo]. */
export type Profile = ReadonlyArray<readonly [number, number]>;
export const ARM: Profile = [[0, 1], [0.2, 1.12], [0.48, 0.68], [0.6, 0.84], [1, 0.5]];
export const LEG: Profile = [[0, 1], [0.2, 1.06], [0.48, 0.62], [0.6, 0.76], [0.9, 0.44], [1, 0.42]];
export const SLEEVE: Profile = [[0, 1], [0.45, 1.0], [0.8, 1.45], [1, 1.35]];

const profileAt = (keys: Profile, u: number): number => {
  for (let i = 1; i < keys.length; i++) {
    if (u <= keys[i]![0]) {
      const a = keys[i - 1]!, b = keys[i]!;
      return lerp(a[1], b[1], smoothstep((u - a[0]) / (b[0] - a[0])));
    }
  }
  return keys[keys.length - 1]![1];
};

/** Cadena de dos segmentos (hombro→codo→mano o cadera→rodilla→pie) a partir de ángulos y longitudes. */
export type Chain = [Pt, Pt, Pt];
export const chain = (sx: number, sy: number, a1: number, l1: number, a2: number, l2: number): Chain => {
  const e: Pt = [sx + Math.cos(a1) * l1, sy + Math.sin(a1) * l1];
  return [[sx, sy], e, [e[0] + Math.cos(a2) * l2, e[1] + Math.sin(a2) * l2]];
};

/** Extremidad con perfil muscular a lo largo de la cadena J. Devuelve el extremo (mano/pie). */
export function limb(F: Shapes, J: Chain, keys: Profile, base: number): Pt {
  const N = 22;
  const L1 = Math.hypot(J[1][0] - J[0][0], J[1][1] - J[0][1]);
  const L2 = Math.hypot(J[2][0] - J[1][0], J[2][1] - J[1][1]);
  const Lt = L1 + L2;
  let pts: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const d = (i / N) * Lt;
    pts.push(d <= L1
      ? [lerp(J[0][0], J[1][0], d / L1), lerp(J[0][1], J[1][1], d / L1)]
      : [lerp(J[1][0], J[2][0], (d - L1) / L2), lerp(J[1][1], J[2][1], (d - L1) / L2)]);
  }
  // suaviza la articulación
  for (let pass = 0; pass < 3; pass++) {
    pts = pts.map((pt, i) => (i === 0 || i === N ? pt : [(pts[i - 1]![0] + 2 * pt[0] + pts[i + 1]![0]) / 4, (pts[i - 1]![1] + 2 * pt[1] + pts[i + 1]![1]) / 4] as const));
  }
  const tan = (i: number): Pt => {
    const a = pts[Math.min(N, i + 1)]!, b = pts[Math.max(0, i - 1)]!;
    const dx = a[0] - b[0], dy = a[1] - b[1], m = Math.hypot(dx, dy) || 1;
    return [dx / m, dy / m];
  };
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const [tx, ty] = tan(i), w = base * profileAt(keys, i / N);
    L.push([pts[i]![0] - ty * w, pts[i]![1] + tx * w]);
    R.push([pts[i]![0] + ty * w, pts[i]![1] - tx * w]);
  }
  const [ex, ey] = tan(N), [sx, sy] = tan(0), we = base * profileAt(keys, 1), ws = base * profileAt(keys, 0);
  blob(F, [...L, [pts[N]![0] + ex * we * 0.8, pts[N]![1] + ey * we * 0.8], ...R.reverse(), [pts[0]![0] - sx * ws * 0.6, pts[0]![1] - sy * ws * 0.6]]);
  return J[2];
}

const FIST: Pt[] = [[-0.2, -0.5], [0.5, -0.62], [1.05, -0.42], [1.2, 0.05], [1.0, 0.5], [0.4, 0.62], [-0.15, 0.4]];
const OPEN: Pt[] = [[-0.15, -0.45], [0.7, -0.5], [1.5, -0.38], [1.85, -0.12], [1.85, 0.12], [1.5, 0.3], [0.95, 0.4], [0.7, 0.85], [0.45, 0.8], [0.3, 0.45], [-0.15, 0.4]];
export const hand = (F: Shapes, at: Pt, a: number, s: number, open: boolean, flip = 1) => blob(F, tf(open ? OPEN : FIST, at[0], at[1], s, a, flip));

const FOOT: Pt[] = [[-0.35, -0.75], [0.25, -0.55], [1.25, -0.12], [1.55, 0.22], [1.35, 0.42], [-0.45, 0.42], [-0.6, 0]];
export const foot = (F: Shapes, x: number, y: number, s: number, a: number, flip = 1) => blob(F, tf(FOOT, x, y, s, a, flip));

/** Torso en V. nw cuello, sw hombros, cw pecho, ww cintura, hw cadera. `breathe` ensancha los hombros. */
export interface TorsoShape { nw: number; sw: number; cw: number; ww: number; hw: number }
export const torso = (F: Shapes, o: TorsoShape, breathe = 0) => {
  const b = 1 + breathe;
  blob(F, [[-o.nw, -134], [-o.sw * 0.62, -126], [-o.sw, -112 * b], [-o.sw * 1.02, -96], [-o.cw, -66], [-o.ww * 1.04, -26], [-o.ww, 0], [-o.hw, 30], [-o.hw * 0.78, 50], [0, 54], [o.hw * 0.78, 50], [o.hw, 30], [o.ww, 0], [o.ww * 1.04, -26], [o.cw, -66], [o.sw * 1.02, -96], [o.sw, -112 * b], [o.sw * 0.62, -126], [o.nw, -134]]);
};

export const neck = (F: Shapes, w: number, y0: number, y1: number) =>
  blob(F, [[-w, y0], [-w * 0.86, (y0 + y1) / 2], [-w * 0.8, y1], [w * 0.8, y1], [w * 0.86, (y0 + y1) / 2], [w, y0]]);

/** Formas unitarias de cabezas y accesorios. */
export const HEAD: Pt[] = [[0, -1.12], [0.72, -0.82], [0.92, -0.2], [0.84, 0.36], [0.56, 0.8], [0, 0.98], [-0.56, 0.8], [-0.84, 0.36], [-0.92, -0.2], [-0.72, -0.82]];
export const HEAD_PROFILE: Pt[] = [[-0.86, -0.25], [-0.68, -0.85], [0.05, -1.1], [0.72, -0.82], [0.94, -0.35], [0.98, -0.08], [1.14, 0.16], [0.98, 0.3], [1.02, 0.46], [0.88, 0.72], [0.5, 0.88], [0.05, 0.86], [-0.55, 0.55]];
export const JACKAL: Pt[] = [[0.72, 0.72], [0.88, 0.02], [0.62, -0.68], [0.0, -0.9], [-0.62, -0.62], [-1.35, -0.2], [-2.08, 0.0], [-2.2, 0.22], [-2.0, 0.36], [-1.35, 0.42], [-0.5, 0.72]];
export const JACKAL_EAR_1: Pt[] = [[0.12, -0.66], [0.38, -1.6], [0.5, -2.6], [0.66, -1.5], [0.6, -0.6]];
export const JACKAL_EAR_2: Pt[] = [[-0.28, -0.72], [-0.2, -1.6], [-0.1, -2.45], [0.1, -1.5], [0.12, -0.74]];
export const FALCON: Pt[] = [[0.82, 0.62], [0.96, -0.08], [0.62, -0.82], [0.0, -1.02], [-0.62, -0.78], [-0.96, -0.32], [-1.32, -0.08], [-1.6, 0.22], [-1.42, 0.3], [-1.18, 0.22], [-0.98, 0.42], [-0.6, 0.74]];
export const BEARD: Pt[] = [[-0.82, 0.2], [-0.7, 0.75], [-0.45, 1.25], [-0.15, 1.55], [0.15, 1.55], [0.45, 1.25], [0.7, 0.75], [0.82, 0.2], [0.4, 0.55], [-0.4, 0.55]];

/** Piernas en pie (con pies), simétricas. */
export function legsStanding(F: Shapes, hip: number, spread: number, len: number, w: number, footSize: number, sway = 0) {
  for (const s of [-1, 1]) {
    const a = PI / 2 - s * spread + sway;
    const J = chain(s * hip, 40, a, len, a + s * 0.03, len * 0.97);
    limb(F, J, LEG, w);
    foot(F, J[2][0] - s * 2, J[2][1] + 2, footSize, s < 0 ? 0.1 : -0.1, s < 0 ? -1 : 1);
  }
}

/**
 * Pinta la silueta a contraluz: luz de borde desplazada arriba a la derecha (con brillo), un segundo
 * borde tenue a la izquierda y encima el relleno oscuro en degradado vertical.
 */
export function silhouette(ctx: CanvasRenderingContext2D, F: Shapes, rim: string, glow: number, top: number, bottom: number) {
  ctx.save(); ctx.translate(2.6, -2.4); ctx.fillStyle = rim; ctx.shadowColor = rim; ctx.shadowBlur = glow; for (const p of F) ctx.fill(p); ctx.restore();
  ctx.save(); ctx.translate(-1.5, 0); ctx.fillStyle = rim; ctx.globalAlpha *= 0.35; for (const p of F) ctx.fill(p); ctx.restore();
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#13161E'); g.addColorStop(0.55, '#08090D'); g.addColorStop(1, '#030304');
  ctx.save(); ctx.fillStyle = g; for (const p of F) ctx.fill(p); ctx.restore();
}
