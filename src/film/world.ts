/**
 * Datos aleatorios de la película, generados una vez con semilla fija (siempre iguales).
 * El ORDEN de generación importa: es el del prototipo, para que todo quede en el mismo sitio.
 */
import { createRng, PI } from './core/math';

export interface Star { x: number; y: number; z: number; tw: number }
export interface Dust { x: number; y: number; z: number; s: number; ph: number }
export interface Particle { x: number; y: number; s: number; ph: number }
export interface Cloud { x: number; y: number; r: number; s: number; d: number }
export interface Drop { x: number; y: number; s: number }
export interface Debris { vx: number; vy: number; s: number }
export type Poly = Array<[number, number]>;
/** Rayo: trazo principal (de 0,0 a 0,1) y ramas que salen a cierta altura `start`. */
export interface Bolt { main: Poly; branches: Array<{ start: number; pts: Poly }> }

export interface World {
  stars: Star[];
  dust: Dust[];
  parts: Particle[];
  clouds: Cloud[];
  rain: Drop[];
  debris: Debris[];
  cracks: Poly[];
  bolts: Bolt[];
}

export function buildWorld(seed = 11): World {
  const rnd = createRng(seed);
  const stars = Array.from({ length: 420 }, () => ({ x: (rnd() - 0.5) * 2, y: (rnd() - 0.5) * 2, z: rnd(), tw: rnd() * 6.28 }));
  const dust = Array.from({ length: 140 }, () => ({ x: (rnd() - 0.5) * 760, y: (rnd() - 0.5) * 480, z: rnd() * 3200, s: rnd(), ph: rnd() * 6.28 }));
  const parts = Array.from({ length: 160 }, () => ({ x: rnd(), y: rnd(), s: rnd(), ph: rnd() * 6.28 }));
  const clouds = Array.from({ length: 70 }, () => ({ x: rnd() * 1.4 - 0.2, y: rnd() * 0.55 - 0.05, r: 0.12 + rnd() * 0.22, s: 0.3 + rnd() * 0.7, d: rnd() }));
  const rain = Array.from({ length: 260 }, () => ({ x: rnd(), y: rnd(), s: 0.6 + rnd() * 0.8 }));
  const debris = Array.from({ length: 90 }, () => {
    const a = -PI * rnd();
    const sp = 0.3 + rnd() * 1.1;
    return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: rnd() };
  });
  const cracks = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * PI * 2 + rnd() * 0.3;
    const pts: Poly = [[0, 0]];
    let x = 0, y = 0;
    const n = 6 + Math.floor(rnd() * 4);
    for (let k = 0; k < n; k++) {
      const aa = a + (rnd() - 0.5) * 0.8;
      const l = 20 + rnd() * 45;
      x += Math.cos(aa) * l; y += Math.sin(aa) * l;
      pts.push([x, y]);
    }
    return pts;
  });

  // Desplazamiento de punto medio: subdivide el segmento y desvía el punto medio, a menos amplitud cada vez.
  const boltPath = (x1: number, y1: number, x2: number, y2: number, disp: number, depth: number, out: Poly) => {
    if (depth === 0) { out.push([x2, y2]); return; }
    const mx = (x1 + x2) / 2 + (rnd() - 0.5) * disp;
    const my = (y1 + y2) / 2 + (rnd() - 0.5) * disp * 0.35;
    boltPath(x1, y1, mx, my, disp / 2, depth - 1, out);
    boltPath(mx, my, x2, y2, disp / 2, depth - 1, out);
  };
  // Tres variantes que se alternan para el parpadeo.
  const bolts = [0, 1, 2].map(() => {
    const main: Poly = [[0, 0]];
    boltPath(0, 0, 0, 1, 0.45, 7, main);
    const branches = [0.22, 0.4, 0.55, 0.7].map((f) => {
      const i = Math.floor(f * (main.length - 1));
      const [bx, by] = main[i]!;
      const dir = rnd() > 0.5 ? 1 : -1;
      const len = 0.15 + rnd() * 0.2;
      const pts: Poly = [[bx, by]];
      boltPath(bx, by, bx + dir * len * 0.9, by + len, 0.18, 5, pts);
      return { start: f, pts };
    });
    return { main, branches };
  });

  return { stars, dust, parts, clouds, rain, debris, cracks, bolts };
}
