/**
 * El motor: un único bucle requestAnimationFrame que lee el scroll una vez por fotograma, suaviza el
 * progreso y escribe textos, pergaminos y canvas. Se pausa con la pestaña oculta.
 */
import { bindChapters } from './chapters';
import { clamp01 } from './core/math';
import { corridorEase, corridorVisibility, P1, P2, parseRange, progressFromScroll, umap, unumap } from './core/timeline';
import { applyOverlays, collectOverlays, restingProgress } from './overlays';
import { drawCinema } from './scenes/cinema';
import { corridorPush, drawCorridor } from './scenes/corridor';
import { drawGods } from './scenes/gods';
import { createLayer } from './scenes/layer';
import { drawStarfield, drawTitleRing } from './scenes/opening';
import { collectScrolls, hideScrolls, updateScrolls } from './scenes/scrolls';
import { drawStorm } from './scenes/storm';
import { filmStrings } from './strings';
import { buildWorld } from './world';
import type { Lang } from '../i18n/config';

const SMOOTHING = 0.1;
const MAX_DPR = 2;
/** Muelle de la cámara del pasillo (rigidez; amortiguamiento crítico). */
const SPRING_K = 38;
export const WIDE_BREAKPOINT = 900;

export interface FilmOptions {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  lang: Lang;
  /** si se da, la película queda congelada en ese progreso de scroll (capturas y depuración) */
  frozenP?: number | null;
}

export function startFilm({ root, canvas, lang, frozenP = null }: FilmOptions): () => void {
  const main = canvas.getContext('2d');
  if (!main) throw new Error('Canvas 2D no disponible');
  const layer = createLayer();
  const world = buildWorld();
  const strings = filmStrings(lang);
  const overlays = collectOverlays(root);
  const scrolls = collectScrolls(root);
  const bar = root.querySelector<HTMLElement>('[data-progress]');
  const still = frozenP != null;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = still || motionQuery.matches;
  const onMotion = () => { reduce = still || motionQuery.matches; };
  motionQuery.addEventListener('change', onMotion);

  // Medidas por eventos: dentro del bucle solo se lee getBoundingClientRect del contenedor.
  let W = 0, H = 0, dpr = 1, vh = window.innerHeight;
  const resize = new ResizeObserver(([entry]) => {
    if (!entry) return;
    W = entry.contentRect.width; H = entry.contentRect.height;
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    vh = window.innerHeight;
  });
  resize.observe(canvas);
  const onWindowResize = () => (vh = window.innerHeight);
  window.addEventListener('resize', onWindowResize, { passive: true });

  let ps: number | null = null;
  let vel = 0;
  let cam: { x: number; v: number } | null = null;
  let lastSpring = 0;

  const frame = (now: number) => {
    const rect = root.getBoundingClientRect();
    const target = still ? frozenP! : progressFromScroll(rect.top, rect.height, vh);
    const prev = ps ?? target;
    ps = ps == null || reduce ? target : ps + (target - ps) * SMOOTHING;
    vel = vel * 0.85 + Math.abs(ps - prev) * 0.15;
    const P = ps, p = umap(P);

    applyOverlays(overlays, p, P, reduce);
    if (bar) bar.style.transform = `scaleX(${P.toFixed(4)})`;
    chapters?.update(P);
    if (W <= 0 || H <= 0) return;

    const t = reduce ? 0 : now;
    const ctx = main;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'middle'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const stage = { W, H, dpr, wide: W >= WIDE_BREAKPOINT };

    const pv = corridorVisibility(P);
    drawStarfield(ctx, W, H, p, t, vel, reduce, world);
    drawTitleRing(ctx, W, H, p, t);
    drawGods(ctx, layer, stage, p, t, pv, reduce, world, strings);

    if (pv > 0.01) {
      const pq = clamp01((P - P1) / (P2 - P1));
      const pe = corridorEase(pq);
      // Cámara del pasillo con inercia: muelle críticamente amortiguado hacia `pe`.
      const dt = Math.min(0.05, lastSpring ? (now - lastSpring) / 1000 : 0.016);
      lastSpring = now;
      if (!cam || reduce || pv < 0.05) cam = { x: pe, v: 0 };
      else {
        const C = 2 * Math.sqrt(SPRING_K);
        cam.v += (SPRING_K * (pe - cam.x) - C * cam.v) * dt;
        cam.x += cam.v * dt;
      }
      drawCorridor(ctx, { W, H, pv, pq, pes: cam.x, t, vel, reduce }, world);
      updateScrolls(scrolls, { pv, pq, pes: cam.x, push: corridorPush(pq), t, reduce });
    } else hideScrolls(scrolls);

    drawStorm(ctx, layer, stage, p, t, pv, reduce, world);
    drawCinema(ctx, W, H, p, P, reduce);
  };

  let raf = 0;
  let running = false;
  const loop = (now: number) => {
    try {
      frame(now);
    } catch (err) {
      // Si el motor falla, se vuelve al documento lineal (el mismo que sin JS) en vez de quedarse a medias.
      console.error('[film] error en el fotograma, se desactiva la película', err);
      stop();
      document.documentElement.classList.remove('film-on');
      return;
    }
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVisibility);

  /** Lleva el scroll de la página al progreso real `P` de la película. */
  const scrollToP = (P: number) => {
    const r = root.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + P * (r.height - vh), behavior: reduce ? 'auto' : 'smooth' });
  };

  // Teclado: al enfocar un enlace de la película, llevar el scroll al momento en que es visible.
  let jumping = false;
  const onFocus = (e: FocusEvent) => {
    if (still || jumping) return;
    const owner = (e.target as HTMLElement).closest<HTMLElement>('[data-r]');
    if (!owner || !root.contains(owner)) return;
    const rest = restingProgress(parseRange(owner.dataset.r));
    scrollToP(owner.dataset.space === 'p' ? rest : unumap(rest));
  };
  root.addEventListener('focusin', onFocus);

  // Menú «Secciones»: salto al momento de la sección y foco en su titular (sin que el foco mueva el scroll).
  const chapters = bindChapters(root, (P, target) => {
    if (still) return;
    scrollToP(P);
    jumping = true;
    try {
      target?.focus({ preventScroll: true });
    } finally {
      jumping = false;
    }
  });

  if (!document.hidden) start();

  return () => {
    stop();
    resize.disconnect();
    window.removeEventListener('resize', onWindowResize);
    motionQuery.removeEventListener('change', onMotion);
    document.removeEventListener('visibilitychange', onVisibility);
    root.removeEventListener('focusin', onFocus);
    chapters?.destroy();
  };
}
