## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Proyecto

Lee `README.md` (formulario de contacto, "dónde tocar qué").
- La portada es la película "Deus Ex Code" (`src/film/`): sin librerías de animación; todo texto visible en HTML.
  Antes de dar un cambio visual por bueno, compara con el prototipo (`scripts/compare.mjs`).
- Es un sitio estático salvo `src/pages/api/contact.ts` (`prerender = false`, función de Vercel).
- La lógica del contacto vive en `src/lib/contact/` sin dependencias de Astro: testéala allí (`tests/unit`).
- Secretos solo por `astro:env/server` (esquema en `astro.config.mjs`); nunca en el código ni en git.
- Todo texto nuevo, en `es` y `en`.
- Antes de dar algo por bueno: `pnpm check`, `pnpm test` y `pnpm test:e2e`.
