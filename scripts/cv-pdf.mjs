/**
 * Genera los CV en PDF (uno por idioma) desde /cv/ (es) y /en/cv/ (en). Con `pnpm dev` en marcha:
 *   BASE_URL=http://localhost:4321/ node scripts/cv-pdf.mjs
 * Salida: public/cv/jose-carlos-vilaseca-<lang>.pdf
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE_URL ?? 'http://localhost:4321/';
const LANGS = { es: { path: 'cv/', page: 'Página' }, en: { path: 'en/cv/', page: 'Page' } };
mkdirSync('public/cv', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [lang, { path: route, page: pageWord }] of Object.entries(LANGS)) {
  const res = await page.goto(new URL(route, base).href, { waitUntil: 'networkidle' });
  if (!res || res.status() !== 200) throw new Error(`/${route} respondió ${res?.status()}: ¿está el servidor en marcha?`);
  await page.evaluate(async () => document.fonts.ready);
  const path = `public/cv/jose-carlos-vilaseca-${lang}.pdf`;
  await page.pdf({
    path,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-family:Arial,sans-serif;font-size:7.5px;color:#8a7d66;margin:0 16mm;width:calc(100% - 32mm);display:flex;justify-content:space-between">
      <span>José Carlos Vilaseca — CV</span>
      <span>${pageWord} <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
  });
  console.log(`${path} generado`);
}
await browser.close();
