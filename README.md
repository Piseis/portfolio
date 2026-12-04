# Deus Ex Code — portfolio v2 de José Carlos Vilaseca

Portfolio como **película controlada por scroll** con dioses dibujados en canvas (Asura, Thor, Anubis,
Quetzalcóatl, Ra, Cronos y Zeus), un pasillo de proyectos con pergaminos y, debajo, un **formulario de contacto
que envía correo** con Resend desde una función de Vercel. Bilingüe: español en `/`, inglés en `/en/`.

Diseño de referencia: `docs/fixtures/deus-ex-code/` (brief y prototipo; no versionado).
`/?p=0.42` congela la película en ese punto del scroll (sin grano ni animaciones propias).

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | servidor de desarrollo (el formulario funciona: sin `RESEND_API_KEY` simula el envío en la consola) |
| `pnpm build` | build para Vercel (`.vercel/output/`): páginas estáticas + la función `/api/contact/` |
| `pnpm check` | tipos (Astro + TS) |
| `pnpm test` | tests unitarios (Vitest): validación, correo, límite de envíos y endpoint |
| `pnpm test:e2e` | tests de navegador (Playwright + axe) contra `astro dev` |
| `node scripts/compare.mjs [dir] [ancho] [alto]` | capturas del prototipo y de la reconstrucción en los mismos puntos (con `pnpm dev` en marcha; `BASE_URL`, `POINTS`) |
| `node scripts/og.mjs` | regenera `public/og.png` desde la portada (con `pnpm dev` en marcha) |
| `node scripts/cv-pdf.mjs` | regenera los CV en PDF `public/cv/jose-carlos-vilaseca-{es,en}.pdf` (con `pnpm dev` en marcha) |

`astro preview` no funciona con el adaptador de Vercel; para probar el build tal cual: `vercel dev`.

## La película

```
src/film/
  engine.ts          bucle rAF único: lee el scroll 1 vez/frame, suaviza, escribe textos/pergaminos/canvas; pausa con la pestaña oculta
  core/timeline.ts   P (scroll) y p = umap(P) (tiempo de los dioses, congelado en el pasillo P1–P2); paradas FQ; tramos de cada dios
  core/math.ts       easing (smoothstep, smootherstep, easeOutBack…), generador con semilla
  render/rig.ts      "rig" orgánico: extremidades con perfil muscular (Catmull-Rom → bézier), manos, pies, torso, cabezas; silueta a contraluz
  render/fx.ts       halos, ojos, niebla, orbes, brasas, chispas
  gods/*.ts          un dios por archivo (asura, thor, anubis, quetzalcoatl, ra, cronos, zeus); hermes.ts es el corredor del salto
  scenes/            opening (estrellas y anillo), gods (composición por capa), corridor (pasillo), scrolls (pergaminos HTML),
                     storm (Zeus y el rayo), cinema (bandas, viñeta, grano), layer (lienzo fuera de pantalla)
  world.ts           estrellas, polvo, nubes, lluvia, esquirlas, grietas y rayos (semilla fija: siempre iguales)
  strings.ts         textos que dibuja el canvas, por idioma
  overlays.ts        efectos de los textos HTML: rise, scale, slam, fade
src/content/film.ts  guion: todos los textos (es/en) y cuándo aparecen
src/components/Film.astro  el escenario: canvas (aria-hidden) + todo el texto en HTML
```

- **Accesibilidad**: todo el texto es HTML y cada sección describe en texto lo que muestra el canvas. Los
  textos se ocultan solo con opacidad (siguen en el árbol de accesibilidad). Al enfocar un botón con el
  teclado, la película salta a su momento. "Saltar al contacto" lleva al formulario.
- **Menú «Secciones»** (HUD): lleva a cualquier sección (01–09) o al formulario. Con la película, salta al
  momento en que se ve la sección, enfoca su titular y marca la actual (`aria-current`); sin JS, son anclas.
  El índice (`CHAPTERS` en `src/content/film.ts`) se calcula desde los rangos del guion; la lógica, en `src/film/chapters.ts`.
- **Salto entre secciones** (`src/film/jump.ts`): no se recorre la película hasta el destino. Hermes cruza la
  pantalla (`src/film/jumps/hermes.ts`; hacia la derecha si se avanza, hacia la izquierda si se retrocede) y su
  estela la tapa; con ella tapada se salta justo antes de la sección, con la cartela del capítulo, y al
  barrerse la estela se ve entrar la sección. Con movimiento reducido, fundido corto.
  `prefers-reduced-motion`: sin grano, flotación, parpadeos ni desenfoque; todo avanza solo con el scroll.
- **Sin JS** (o si el motor falla): la clase `film-on` no se pone y la portada es una página lineal con todo
  el contenido (perfil, stack, trayectoria, proyectos y contacto).
- **Móvil (< 900 px)**: dioses arriba, textos abajo en cajas tipo subtítulo; pergaminos al 86 % del ancho.
- **Cambios respecto al prototipo**: rol con Next.js en lugar de React; email personal (placeholder) en lugar
  del de Avangenio, y el botón "Escríbeme" lleva al formulario mientras no haya email; antetítulo de los
  pergaminos en `#7A4E10` (el `#8A5A16` original no llegaba a contraste AA sobre el papel); el dios de la
  sección 05 es Quetzalcóatl (`src/film/gods/quetzalcoatl.ts`, color `#6FE0C0`) en lugar de Hermes, que ahora solo
  aparece en el salto entre secciones, con las alas de los talones más grandes y en abanico de plumas
  (`HERMES_WINGS` en `src/film/gods/hermes.ts`).

## CV en PDF

"Descargar CV" baja el PDF del idioma de la página (`/cv/jose-carlos-vilaseca-es.pdf` o `-en.pdf`).

- El contenido está en `src/content/cv.ts` (inglés = texto del CV original; español = traducción) y los datos de
  contacto salen de `src/config/site.ts` (sin teléfono ni email de empleadores).
- `src/views/CvDocument.astro` lo maqueta para A4 con cabecera propia (banda oscura, nombre en Cinzel, filete
  dorado). Se ve en HTML en `/cv/` y `/en/cv/` (con `noindex`).
- Tras cambiar el CV o los datos de contacto: `pnpm dev` y `node scripts/cv-pdf.mjs`, y revisa los PDF.

## Formulario de contacto

```
ContactForm.astro ──POST /api/contact/──▶ src/pages/api/contact.ts (prerender = false, función de Vercel)
                                            └─ src/lib/contact/handler.ts  validación → límite → envío
                                                 ├─ schema.ts      reglas de los campos (zod)
                                                 ├─ email.ts       el correo que recibes (texto + HTML escapado)
                                                 ├─ mailer.ts      Resend, o consola en desarrollo
                                                 └─ rate-limit.ts  3 mensajes válidos / 10 min por IP
```

- **Sin JS**: envío normal y redirección (303) a `/contacto/enviado/` o `/contacto/error/?reason=…`
  (en inglés, `/en/contact/sent/` y `/en/contact/error/`). Valida el navegador (`required`, `type=email`…).
- **Con JS**: envío con `fetch`, errores junto a cada campo y mensaje de estado (`role="status"`).
- **Antispam**: campo trampa oculto (`website`): si llega relleno se responde "ok" y no se envía nada.
  El límite por IP vive en la memoria de cada instancia de la función (freno simple, no estricto).
- **Respuesta**: el correo lleva `Reply-To` con el email de quien escribe; respondes desde tu cliente.
- **Privacidad**: los logs del servidor no incluyen el contenido de los mensajes.

### Configurar el envío (Resend)

1. Crea una cuenta en [resend.com](https://resend.com) y una API key.
2. Variables de entorno (local: copia `.env.example` a `.env`; Vercel: Project → Settings → Environment Variables):
   - `RESEND_API_KEY`: la API key.
   - `CONTACT_TO`: el email donde quieres recibir los mensajes.
   - `CONTACT_FROM` (opcional): remitente. Sin dominio verificado en Resend se usa
     `onboarding@resend.dev`, que **solo puede enviar al email de tu cuenta de Resend**. Para cualquier
     destino, verifica un dominio en Resend y usa p. ej. `Portfolio <contacto@tudominio.com>`.
3. Sin `RESEND_API_KEY`/`CONTACT_TO` en producción, el endpoint responde 503 y el formulario pide escribir por email.

## Dónde tocar qué

| Quiero cambiar… | Archivo |
|---|---|
| Nombre, rol, ubicación, email público, GitHub, LinkedIn, URL, título SEO, acento | `src/config/site.ts` (placeholders: `grep -rn "\[TU" src`) |
| Textos de la película, proyectos, cuándo aparece cada cosa y el menú «Secciones» | `src/content/film.ts` |
| Textos del canvas (etiquetas de los dioses) | `src/film/strings.ts` |
| Contenido del CV en PDF | `src/content/cv.ts` (y regenerar con `scripts/cv-pdf.mjs`) |
| Textos de interfaz (formulario, mensajes, navegación) | `src/i18n/ui.ts` |
| Rutas por idioma | `src/i18n/config.ts` → `routes` |
| Portada (película + formulario) | `src/views/Home.astro` (las páginas de `src/pages/` solo enrutan) |
| Cabecera, pie, layout y SEO | `src/components/Header.astro`, `Footer.astro`, `src/layouts/Base.astro` |
| Colores y tipografías | `src/styles/global.css` |

Todo texto tiene versión `es` y `en` (tipo `Localized`): TypeScript avisa si falta una traducción.

## Despliegue

Vercel (pendiente). Antes de publicar: cambiar `site` en `astro.config.mjs` y `SITE.url` al dominio real,
configurar las variables de Resend; si cambian los datos de contacto, regenerar los PDF del CV.
