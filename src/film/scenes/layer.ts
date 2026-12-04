/**
 * Lienzo fuera de pantalla para componer una figura con su propia opacidad: se dibuja opaca aquí y se
 * vuelca con globalAlpha. Si se pintara con alpha directamente, el relleno dejaría ver la luz de borde.
 */
export interface Layer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

export function createLayer(): Layer {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');
  return { canvas, ctx };
}

/** Limpia la capa (del tamaño del canvas principal) y la deja en CSS px, lista para dibujar. */
export function beginLayer(layer: Layer, width: number, height: number, dpr: number): CanvasRenderingContext2D {
  const { canvas, ctx } = layer;
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, width, height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.textBaseline = 'middle'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  return ctx;
}

export function composite(main: CanvasRenderingContext2D, layer: Layer, alpha: number) {
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = alpha; main.drawImage(layer.canvas, 0, 0); main.restore();
}
