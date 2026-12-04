/**
 * Salto entre secciones — la estela de Hermes. El mensajero cruza la pantalla a toda velocidad (de izquierda
 * a derecha si se avanza en la película, al revés si se retrocede) y deja tras de sí una estela de luz que la
 * tapa como una cortina; en ella va la cartela del capítulo, el mensaje. Después la cola de la estela barre en
 * el mismo sentido, se deshace en chispas y queda la sección de destino.
 */
import { clamp01, lerp, PI, smoothstep } from '../core/math';
import { hermesRunner } from '../gods/hermes';
import { beginLayer, createLayer, type Layer } from '../scenes/layer';
import type { JumpFx } from '../jump';

const RGB = '159,210,255'; // el azul de Hermes (#9FD2FF)
const LINES = 46;
/** Alas de los talones en el salto: más grandes que en su sección, para que se noten. */
const WINGS = 2.1;
const SPARKS = 60;
const frac = (x: number) => x - Math.floor(x);
const hash = (i: number, s: number) => frac(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);

/** Frente de la estela (donde va Hermes) y cola, en fracción del ancho, para el momento `k`. */
export function trail(k: number): { head: number; tail: number } {
  const head = lerp(-0.25, 1.35, clamp01(k / 0.36));
  const tail = k < 0.55 ? -Infinity : lerp(-0.35, 1.35, smoothstep(clamp01((k - 0.55) / 0.4)));
  return { head, tail };
}

let layer: Layer | null = null;

export const hermesFx: JumpFx = ({ ctx, W, H, k, dir, t }) => {
  const { head, tail } = trail(k);
  const xh = head * W, xt = Math.max(tail * W, -W);
  if (xt >= W) return;

  ctx.save();
  // Hacia atrás en la película: todo en espejo (corre de derecha a izquierda).
  if (dir < 0) { ctx.translate(W, 0); ctx.scale(-1, 1); }

  // Ondulación de los bordes, como el aire que deja al pasar.
  const wave = (y: number, ph: number) => Math.sin(y / 70 + t / 90 + ph) * 14 + Math.sin(y / 23 + t / 60) * 5;
  const edge = (x: number, ph: number) => {
    for (let y = 0; y <= H; y += 12) ctx.lineTo(x + wave(y, ph), y);
  };

  // Cuerpo de la estela: opaco (entre cola y frente no se ve la película).
  ctx.beginPath(); ctx.moveTo(xt, 0);
  edge(xh, 0);
  for (let y = H; y >= 0; y -= 12) ctx.lineTo(xt + (Number.isFinite(tail) ? wave(y, 2) : 0), y);
  ctx.closePath();
  ctx.fillStyle = '#060a12'; ctx.fill();
  ctx.save(); ctx.clip();

  // Luz dentro de la estela: más intensa cerca del frente, y líneas de velocidad.
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createLinearGradient(xh - W * 0.9, 0, xh, 0);
  glow.addColorStop(0, `rgba(${RGB},0.05)`); glow.addColorStop(0.75, `rgba(${RGB},0.16)`); glow.addColorStop(1, `rgba(${RGB},0.5)`);
  ctx.fillStyle = glow; ctx.fillRect(xt - 40, 0, xh - xt + 80, H);
  for (let i = 0; i < LINES; i++) {
    const y = hash(i, 1) * H;
    const len = W * (0.15 + hash(i, 2) * 0.5);
    const x = xh - frac(hash(i, 3) + t / 700) * (W * 1.4);
    const g = ctx.createLinearGradient(x, 0, x + len, 0);
    g.addColorStop(0, `rgba(${RGB},0)`); g.addColorStop(1, `rgba(220,240,255,${(0.12 + 0.3 * hash(i, 4)).toFixed(3)})`);
    ctx.fillStyle = g; ctx.fillRect(x, y, len, 1 + hash(i, 5) * 1.4);
  }
  // Oscurece el centro para que la cartela (el mensaje) se lea.
  ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(W / 2, H * 0.48, 0, W / 2, H * 0.48, Math.min(W, H) * 0.45);
  v.addColorStop(0, 'rgba(6,10,18,0.75)'); v.addColorStop(1, 'rgba(6,10,18,0)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Bordes luminosos: el frente (donde corre Hermes) y la cola que se deshace en chispas.
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(225,242,255,0.9)'; ctx.shadowColor = '#9FD2FF'; ctx.shadowBlur = 24; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(xh + wave(0, 0), 0); edge(xh, 0); ctx.stroke();
  if (Number.isFinite(tail)) {
    ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(xt + wave(0, 2), 0); edge(xt, 2); ctx.stroke();
    ctx.globalAlpha = 1; ctx.shadowBlur = 10;
    for (let i = 0; i < SPARKS; i++) {
      const y = hash(i, 6) * H;
      const back = frac(hash(i, 7) + t / 500) * 120;
      const a = (1 - back / 120) * 0.8;
      ctx.fillStyle = `rgba(210,236,255,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(xt + wave(y, 2) - back, y + Math.sin(i + t / 200) * 6, 1 + hash(i, 8) * 1.8, 0, PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // Hermes, justo delante del frente, con dos ecos de velocidad detrás.
  if (xh > -W * 0.2 && xh < W * 1.3) drawRunner(ctx, W, H, xh, t);
  ctx.restore();
};

function drawRunner(main: CanvasRenderingContext2D, W: number, H: number, xh: number, t: number) {
  const m = main.getTransform();
  const dpr = Math.abs(m.d) || 1;
  layer ??= createLayer();
  const lc = beginLayer(layer, main.canvas.width, main.canvas.height, dpr);
  lc.setTransform(m); // mismo espejo que la estela
  const s = Math.min(H * 0.42, W * 0.6) / 470;
  lc.translate(xh + 40 * s, H * 0.52);
  lc.scale(s, s);
  hermesRunner(lc, t / 70, t / 110, 1, WINGS);
  // Ecos: la figura desplazada hacia atrás (en el sentido de la carrera) y cada vez más tenue.
  const back = Math.sign(m.a) * -1;
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
  for (const [off, a] of [[130, 0.14], [65, 0.3], [0, 1]] as const) {
    main.globalAlpha = a;
    main.drawImage(layer.canvas, back * off * s * dpr, 0);
  }
  main.restore();
}
