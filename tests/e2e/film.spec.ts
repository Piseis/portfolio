import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { FQ, P1, P2, unumap } from '../../src/film/core/timeline';

/** ?p= es el scroll real: `god(p)` lleva al instante `p` de los dioses y `stop(k)` ante el pergamino k. */
const god = (p: number) => unumap(p).toFixed(4);
const stop = (k: number) => (P1 + FQ[k]! * (P2 - P1)).toFixed(4);

const opacity = (l: Locator) => l.evaluate((el) => Number(getComputedStyle(el).opacity));

test.describe('película', () => {
  test('arranca en modo película, sin errores, con el canvas decorativo', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/film-on/);
    for (const c of await page.locator('canvas').all()) await expect(c).toHaveAttribute('aria-hidden', 'true');
    await expect.poll(() => opacity(page.getByRole('heading', { level: 1 }))).toBeGreaterThan(0.95);
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  });

  test('cada sección aparece en su momento', async ({ page }) => {
    const at = async (P: string, text: string) => {
      await page.goto(`/?p=${P}`);
      await expect.poll(() => opacity(page.getByText(text, { exact: true }).first())).toBeGreaterThan(0.95);
    };
    await at(god(0.104), 'Soy José Carlos Vilaseca.');
    await at(god(0.182), 'Seis brazos, un stack.');
    await at(god(0.26), 'Un backend que golpea fuerte.');
    await at(god(0.39), 'Cada consulta, en equilibrio.');
    await at(god(0.481), 'Servicios que se entienden.');
    await at(god(0.598), 'Luz sobre la nube.');
    await at(god(0.767), 'Trayectoria.');
  });

  test('pasillo: la quinta parada es CAB · AvangTalent', async ({ page }) => {
    await page.goto(`/?p=${stop(4)}`);
    const card = page.locator('[data-scroll]').nth(4);
    await expect.poll(() => opacity(card.getByRole('heading'))).toBeGreaterThan(0.99);
    await expect(card.getByRole('heading')).toHaveText('Plataformas de evaluación psicométrica');
  });

  test('el título ya no dice "presenta"', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('[data-film]').innerText()).not.toMatch(/PRESENTA/i);
  });

  test('pasillo de proyectos: el pergamino se despliega y el texto se escribe', async ({ page }) => {
    await page.goto(`/?p=${stop(1)}`); // segunda parada: Questar
    const card = page.locator('[data-scroll]').nth(1);
    await expect.poll(() => opacity(card)).toBeGreaterThan(0.9);
    await expect.poll(() => card.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--u')))).toBeGreaterThan(0.99);
    await expect.poll(() => opacity(card.getByRole('heading'))).toBeGreaterThan(0.99);
    // los demás pergaminos no se ven
    await expect.poll(() => opacity(page.locator('[data-scroll]').nth(3))).toBeLessThan(0.05);
  });

  test('contacto: el nombre aparece en el impacto con los botones', async ({ page }) => {
    await page.goto('/?p=1');
    await expect.poll(() => opacity(page.locator('#credits').getByText('JOSÉ CARLOS VILASECA', { exact: true }))).toBeGreaterThan(0.95);
    for (const name of ['Escríbeme', 'GitHub', 'LinkedIn', 'Descargar CV']) {
      await expect(page.locator('#credits').getByRole('link', { name })).toBeVisible();
    }
    await expect(page.locator('#credits')).toContainText('Next.js + TypeScript · La Habana, Cuba');
  });

  test('enlaces de contacto: email, GitHub y LinkedIn personales', async ({ page }) => {
    await page.goto('/?p=1');
    const credits = page.locator('#credits');
    await expect(credits.getByRole('link', { name: 'Escríbeme' })).toHaveAttribute('href', 'mailto:josevilaseca103@gmail.com');
    await expect(credits.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Piseis');
    await expect(credits.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/jose-vilaseca-15b738290/');
  });

  for (const [path, lang, label] of [['/?p=1', 'es', 'Descargar CV'], ['/en/?p=1', 'en', 'Download CV']] as const) {
    test(`el CV se descarga en el idioma de la página (${lang})`, async ({ page, request }) => {
      await page.goto(path);
      const cv = page.locator('#credits').getByRole('link', { name: label });
      await expect(cv).toHaveAttribute('href', `/cv/jose-carlos-vilaseca-${lang}.pdf`);
      await expect(cv).toHaveAttribute('download', `CV-Jose-Carlos-Vilaseca-${lang.toUpperCase()}.pdf`);
      const res = await request.get(`/cv/jose-carlos-vilaseca-${lang}.pdf`);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('application/pdf');
    });
  }

  test('el CV en HTML (fuente del PDF) está en cada idioma y fuera de los buscadores', async ({ page }) => {
    for (const [path, lang, heading] of [['/cv/', 'es', 'Experiencia'], ['/en/cv/', 'en', 'Experience']] as const) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('José Carlos Vilaseca Illnait');
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      expect(await page.content()).not.toMatch(/avangenio\.com|55158862|GSI/);
    }
  });

  test('"Saltar al contacto" es lo primero con el teclado y lleva al formulario', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Saltar al contacto' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole('heading', { name: 'Hablemos' })).toBeInViewport();
  });

  test('con teclado, enfocar un botón del contacto lleva la película hasta él', async ({ page }) => {
    await page.goto('/');
    await page.locator('#credits').getByRole('link', { name: 'GitHub' }).focus();
    await expect.poll(() => opacity(page.locator('.btns')), { timeout: 6000 }).toBeGreaterThan(0.95);
  });

  test('menú «Secciones»: lleva la película a la sección elegida y la marca', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Secciones de la portada' });
    await menu.getByText('Secciones').click();
    await menu.getByRole('link', { name: 'Cloud y DevOps' }).click();
    await expect(menu.getByRole('link', { name: 'Cloud y DevOps' })).toBeHidden(); // el menú se cierra
    await expect.poll(() => opacity(page.getByText('Luz sobre la nube.')), { timeout: 8000 }).toBeGreaterThan(0.95);
    await expect(page.getByRole('heading', { name: 'Luz sobre la nube.' })).toBeFocused();
    await menu.getByText('Secciones').click();
    await expect(menu.getByRole('link', { name: 'Cloud y DevOps' })).toHaveAttribute('aria-current', 'location');

    await menu.getByRole('link', { name: 'Contacto' }).click();
    await expect.poll(() => opacity(page.locator('.btns')), { timeout: 8000 }).toBeGreaterThan(0.95);
  });

  test('menú «Secciones»: el salto no recorre las secciones intermedias', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Secciones de la portada' });
    await menu.locator('summary').click();
    // muestrea la opacidad de una sección intermedia (Backend) durante todo el salto a Trayectoria
    const sampling = page.evaluate(() => new Promise<number>((done) => {
      const h = [...document.querySelectorAll('h2')].find((e) => e.textContent === 'Un backend que golpea fuerte.')!;
      let max = 0;
      const t0 = performance.now();
      const tick = () => {
        max = Math.max(max, Number(getComputedStyle(h).opacity));
        if (performance.now() - t0 < 2500) requestAnimationFrame(tick); else done(max);
      };
      requestAnimationFrame(tick);
    }));
    await menu.getByRole('link', { name: 'Trayectoria' }).click();
    expect(await sampling).toBeLessThan(0.05);
    await expect.poll(() => opacity(page.getByText('Trayectoria.', { exact: true }))).toBeGreaterThan(0.95);
  });

  test('menú «Secciones»: con teclado se abre, se recorre y se cierra con Escape', async ({ page }) => {
    await page.goto('/en/');
    const summary = page.getByRole('navigation', { name: 'Home page sections' }).locator('summary');
    await expect(summary).toHaveText('Sections');
    await summary.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'About me' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('link', { name: 'About me' })).toBeHidden();
    await expect(summary).toBeFocused();
  });

  test('movimiento reducido: sin desenfoque ni desplazamientos', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    const h = await page.locator('[data-film]').evaluate((el) => (el as HTMLElement).offsetHeight);
    await page.evaluate((h) => window.scrollTo(0, h * 0.08), h);
    await page.waitForTimeout(200);
    const styles = await page.locator('[data-fx]').evaluateAll((els) => els.map((el) => [(el as HTMLElement).style.filter, (el as HTMLElement).style.transform]));
    for (const [filter, transform] of styles) {
      expect(filter).toBe('none');
      expect(transform).toBe('none');
    }
    await ctx.close();
  });

  test('en inglés, textos del guion traducidos', async ({ page }) => {
    await page.goto(`/en/?p=${god(0.26)}`);
    await expect.poll(() => opacity(page.getByText('A backend that hits hard.'))).toBeGreaterThan(0.95);
  });

  test('no publica teléfono ni email de un empleador', async ({ page }) => {
    for (const path of ['/', '/en/']) {
      await page.goto(path);
      expect(await page.content()).not.toMatch(/avangenio\.com|\+53|55158862/);
    }
  });
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('todo el contenido se lee como página normal', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/film-on/);
    for (const text of ['Soy José Carlos Vilaseca.', 'Seis brazos, un stack.', 'Trayectoria.', 'Lo que he construido', 'Plataforma de gestión de flotas', 'JOSÉ CARLOS VILASECA']) {
      await expect(page.getByText(text, { exact: true }).first()).toBeVisible();
    }
    await expect(page.locator('[data-scroll]')).toHaveCount(5);
    await expect(page.locator('#contact form')).toBeVisible();
  });

  test('el menú «Secciones» funciona con anclas normales', async ({ page }) => {
    await page.goto('/');
    await page.getByText('Secciones', { exact: true }).click();
    await page.getByRole('link', { name: 'Trayectoria' }).click();
    await expect(page).toHaveURL(/#sec-career$/);
    await expect(page.getByRole('heading', { name: 'Trayectoria.' })).toBeInViewport();
  });
});

test('accesibilidad (axe) de la versión sin JS', async ({ page }) => {
  await page.route('**/*.js', (r) => r.abort());
  await page.route(/\/(\?.*)?$/, async (route) => {
    const res = await route.fetch();
    const html = (await res.text()).replace(/<script>document\.documentElement\.classList\.add\('film-on'\);<\/script>/, '');
    await route.fulfill({ response: res, body: html });
  });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/film-on/);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

for (const P of [god(0.026), god(0.182), god(0.39), god(0.767), stop(1), stop(4), '1']) {
  test(`accesibilidad (axe) de la película en p=${P}`, async ({ page }) => {
    await page.goto(`/?p=${P}`);
    await page.waitForTimeout(300);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test.describe('móvil', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('dioses arriba, textos abajo y sin etiqueta de sección', async ({ page }) => {
    await page.goto(`/?p=${god(0.26)}`);
    const h2 = page.getByText('Un backend que golpea fuerte.');
    await expect.poll(() => opacity(h2)).toBeGreaterThan(0.95);
    expect((await h2.boundingBox())!.y).toBeGreaterThan(844 * 0.5);
    await expect(page.locator('.labels')).toBeHidden();
  });

  test('los pergaminos ocupan el 86 % del ancho', async ({ page }) => {
    await page.goto(`/?p=${stop(1)}`);
    const w = await page.locator('[data-scroll]').nth(1).evaluate((el) => (el as HTMLElement).offsetWidth);
    expect(Math.abs(w - 390 * 0.86)).toBeLessThan(2);
  });
});
