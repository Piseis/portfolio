/**
 * Genera public/og.png (1200×630) desde la portada de la película. Con `pnpm dev` en marcha:
 *   BASE_URL=http://localhost:4321/ node scripts/og.mjs
 */
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL ?? 'http://localhost:4321/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(`${base}?p=0.015`);
await page.evaluate(async () => document.fonts.ready);
await page.addStyleTag({ content: '.hint, .progress, .hud { display: none !important; }' });
await page.waitForTimeout(400);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('public/og.png generado');
