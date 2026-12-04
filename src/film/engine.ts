/**
 * El motor: un único bucle requestAnimationFrame que lee el scroll una vez por fotograma, suaviza el
 * progreso y escribe textos, pergaminos y canvas. Se pausa con la pestaña oculta.
 */
import { bindChapters } from './chapters';
import { clamp01, lerp, smootherstep } from './core/math';
import { corridorEase, corridorVisibility, P1, P2, parseRange, progressFromScroll, umap, unumap } from './core/timeline';
import { cardAt, coverAt, fadeFx, GLIDE_MS, JUMP_MS, JUMP_MS_REDUCED, jumpFx, SNAP_AT } from './jump';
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
  /** lienzo del salto entre secciones (encima de los textos); opcional */
  jumpCanvas?: HTMLCanvasElement | null;
  lang: Lang;
  /** si se da, la película queda congelada en ese progreso de scroll (capturas y depuración) */
  frozenP?: number | null;
}

export function startFilm({ root, canvas, jumpCanvas = null, lang, frozenP = null }: FilmOptions): () => void {
  const main = canvas.getContext('2d');
  if (!main) throw new Error('Canvas 2D no disponible');
  const layer = createLayer();
  const world = buildWorld();
  const strings = filmStrings(lang);
  const overlays = collectOverlays(root);
  const scrolls = collectScrolls(root);
  const bar = root.querySelector<HTMLElement>('[data-progress]');
  const jctx = jumpCanvas?.getContext('2d') ?? null;
  const card = root.querySelector<HTMLElement>('[data-jump-card]');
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
    if (jumpCanvas) { jumpCanvas.width = canvas.width; jumpCanvas.height = canvas.height; }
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
    if (jump) stepJump(now);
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
    if (jump) drawJump(now);
  };

  // ---------- Salto entre secciones (ver jump.ts) ----------
  interface Jump { start: number; land: number; at: number; dir: 1 | -1; target: HTMLElement | null; snapped: number | null; reduce: boolean }
  let jump: Jump | null = null;

  /** Coloca el scroll en el progreso real `P` sin animación. */
  const setScroll = (P: number) => {
    const r = root.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top + P * (r.height - vh), behavior: 'instant' });
  };
  const jumpK = (j: Jump, now: number) => (now - j.start) / (j.reduce ? JUMP_MS_REDUCED : JUMP_MS);

  /** Antes de leer el scroll: con la pantalla tapada, salta; después, avanza hasta la sección. */
  const stepJump = (now: number) => {
    const j = jump!;
    if (j.snapped == null && jumpK(j, now) >= SNAP_AT) {
      setScroll(j.reduce ? j.at : j.land);
      ps = null; vel = 0; cam = null; // sin suavizado: la película aparece ya en el destino
      j.snapped = now;
      focusQuietly(j.target);
    }
    if (j.snapped != null && !j.reduce) {
      const g = clamp01((now - j.snapped) / GLIDE_MS);
      setScroll(lerp(j.land, j.at, smootherstep(g)));
    }
  };

  /** Después de pintar la película: el efecto y la cartela del capítulo. */
  const drawJump = (now: number) => {
    const j = jump!;
    const k = clamp01(jumpK(j, now));
    const glided = j.reduce || (j.snapped != null && now - j.snapped >= GLIDE_MS);
    if (jctx && jumpCanvas) {
      jctx.setTransform(1, 0, 0, 1, 0, 0); jctx.clearRect(0, 0, jumpCanvas.width, jumpCanvas.height);
      if (k < 1) {
        jctx.setTransform(dpr, 0, 0, dpr, 0, 0); jctx.globalAlpha = 1; jctx.globalCompositeOperation = 'source-over';
        const fx = j.reduce ? fadeFx : jumpFx;
        fx({ ctx: jctx, W, H, k, cover: coverAt(k), dir: j.dir, t: now, reduce: j.reduce, world, scene: canvas });
      }
    }
    if (card) card.style.opacity = cardAt(k).toFixed(3);
    if (k >= 1 && glided) endJump();
  };

  const endJump = () => {
    jump = null;
    if (jctx && jumpCanvas) { jctx.setTransform(1, 0, 0, 1, 0, 0); jctx.clearRect(0, 0, jumpCanvas.width, jumpCanvas.height); }
    if (jumpCanvas) jumpCanvas.hidden = true;
    if (card) card.style.opacity = '0';
  };

  const startJump = (land: number, at: number, label: { num: string; name: string }, target: HTMLElement | null, now: number) => {
    const here = ps ?? 0;
    // Si se elige otra sección antes del salto, se cambia el destino sin empezar de nuevo.
    const keep = jump && jump.snapped == null ? jump.start : now;
    jump = { start: keep, land, at, dir: at >= here ? 1 : -1, target, snapped: null, reduce };
    if (jumpCanvas) jumpCanvas.hidden = false;
    if (card) {
      card.querySelector('[data-jump-num]')!.textContent = label.num;
      card.querySelector('[data-jump-name]')!.textContent = label.name;
    }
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

  /** Foco en el titular de la sección sin que el foco mueva el scroll. */
  const focusQuietly = (el: HTMLElement | null) => {
    jumping = true;
    try {
      el?.focus({ preventScroll: true });
    } finally {
      jumping = false;
    }
  };

  // Menú «Secciones»: salto con efecto (ver jump.ts).
  const chapters = bindChapters(root, (ch, target) => {
    if (still) return;
    startJump(ch.land, ch.at, ch.label, target, performance.now());
    start();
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
    if (jump) endJump();
  };
}
