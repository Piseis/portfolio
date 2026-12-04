import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const fill = async (page: Page, v: { name: string; email: string; message: string }) => {
  await page.getByLabel(/^Nombre$|^Name$/).fill(v.name);
  await page.getByLabel('Email', { exact: true }).fill(v.email);
  await page.getByLabel(/^Mensaje$|^Message$/).fill(v.message);
};
const VALID = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Hola, me interesa tu perfil para un proyecto.' };

for (const [lang, path] of [['es', '/'], ['en', '/en/']] as const) {
  test(`[${lang}] portada: idioma, SEO y sin errores`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page).toHaveTitle(/Deus Ex Code — José Carlos Vilaseca/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('DEUS EX CODE');
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /\/en\/$/);
    await expect(page.locator('#contact form')).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('el selector de idioma lleva a la otra versión', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /English version/ }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.getByRole('heading', { name: "Let's talk" })).toBeVisible();
});

test.describe('formulario con JS', () => {
  test('marca los campos inválidos sin enviar', async ({ page }) => {
    let posted = false;
    page.on('request', (r) => r.url().endsWith('/api/contact/') && (posted = true));
    await page.goto('/');
    await fill(page, { name: '', email: 'no-es-email', message: 'corto' });
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page.getByRole('status')).toHaveText('Revisa los campos marcados.');
    await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Escribe un email válido.')).toBeVisible();
    await expect(page.getByLabel(/^Nombre$/)).toBeFocused();
    expect(posted).toBe(false);
  });

  test('envía de verdad al endpoint y confirma sin recargar', async ({ page }) => {
    await page.goto('/');
    await fill(page, VALID);
    const reply = page.waitForResponse((r) => r.url().endsWith('/api/contact/'));
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    expect((await reply).status()).toBe(200);
    await expect(page.getByRole('status')).toHaveText(/Mensaje enviado/);
    await expect(page.getByLabel(/^Nombre$/)).toHaveValue('');
    await expect(page).toHaveURL(/\/$/);
  });

  test('muestra el error del servidor (p. ej. límite de envíos)', async ({ page }) => {
    await page.route('**/api/contact/', (r) => r.fulfill({ status: 429, json: { ok: false, error: 'rate_limited' } }));
    await page.goto('/en/');
    await fill(page, VALID);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('status')).toHaveText(/several messages in a row/);
  });
});

test.describe('formulario sin JS', () => {
  test.use({ javaScriptEnabled: false });

  test('envía y lleva a la página de enviado', async ({ page }) => {
    await page.goto('/en/');
    await fill(page, VALID);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page).toHaveURL(/\/en\/contact\/sent\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Message sent');
  });

  test('el navegador valida los campos obligatorios', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Enviar mensaje' }).click();
    await expect(page).toHaveURL(/\/$/);
    expect(await page.getByLabel(/^Nombre$/).evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  });
});

test('la página de error explica el motivo', async ({ page }) => {
  await page.goto('/contacto/error/?reason=rate_limited');
  await expect(page.getByText(/varios mensajes seguidos/)).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

for (const path of ['/contacto/enviado/', '/en/contact/error/', '/404/']) {
  test(`accesibilidad (axe) de ${path}`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('el campo trampa no se ve ni se alcanza con el teclado', async ({ page }) => {
  await page.goto('/');
  const trap = page.locator('#cf-website');
  await expect(trap).toHaveAttribute('tabindex', '-1');
  const box = await trap.boundingBox();
  expect(box === null || box.x < 0).toBe(true);
});
