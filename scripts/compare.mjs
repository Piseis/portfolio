/**
 * Compara el prototipo (docs/fixtures/deus-ex-code/referencia/deus-ex-code.html) con la reconstrucción
 * en los mismos puntos del scroll. Con `pnpm dev` en marcha:
 *   BASE_URL=http://localhost:4321/ node scripts/compare.mjs [salida] [ancho] [alto]
 * POINTS=0.1,0.5 limita los puntos. Usa movimiento reducido en los dos para que sean deterministas.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = resolve(process.argv[2] ?? 'test-results/compare');
const width = Number(process.argv[3] ?? 1440);
const height = Number(process.argv[4] ?? 900);
const base = process.env.BASE_URL ?? 'http://localhost:4321/';
const proto = pathToFileURL(resolve('docs/fixtures/deus-ex-code/referencia/deus-ex-code.html')).href;
const points = (process.env.POINTS ?? '0.02,0.08,0.14,0.2,0.23,0.3,0.37,0.46,0.55,0.62,0.66,0.7,0.76,0.86,0.9,0.93,1').split(',').map(Number);

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
for (const p of points) {
  const tag = p.toFixed(3);
  await page.goto(proto);
  await page.evaluate(async () => document.fonts.ready);
  await page.evaluate((p) => { const r = document.getElementById('root'); window.scrollTo(0, p * (r.offsetHeight - innerHeight)); }, p);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/p-${tag}-proto.png` });
  await page.goto(`${base}?p=${p}`);
  await page.evaluate(async () => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/p-${tag}-new.png` });
}
await browser.close();
console.log(`capturas en ${out}`);
