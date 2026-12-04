// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

// Sitio estático salvo /api/contact, que corre como función en Vercel (prerender = false).
// `site` debe coincidir con SITE.url de src/config/site.ts; los idiomas con src/i18n/config.ts.
export default defineConfig({
  site: 'https://example.com',
  trailingSlash: 'always',
  adapter: vercel(),
  devToolbar: { enabled: false },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  env: {
    schema: {
      // Clave de API de Resend. Sin ella: en desarrollo el correo se muestra en la consola (simulado);
      // en producción el endpoint responde 503 y el formulario muestra el email como alternativa.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Dónde recibes los mensajes del formulario.
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Remitente. Con un dominio verificado en Resend: "Portfolio <contacto@tudominio.com>".
      // Sin dominio verificado, Resend solo permite onboarding@resend.dev y enviar a tu propia cuenta.
      CONTACT_FROM: envField.string({
        context: 'server',
        access: 'secret',
        optional: true,
        default: 'Portfolio <onboarding@resend.dev>',
      }),
    },
  },
});
