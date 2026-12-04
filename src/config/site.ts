/**
 * Datos personales y del sitio. Los valores entre corchetes son PLACEHOLDERS.
 * Búscalos con: grep -rn "\[TU" src
 */
import type { Localized } from '../i18n/config';

export const SITE = {
  brand: 'jose.dev',
  fullName: 'José Carlos Vilaseca',
  role: {
    es: 'Full Stack Developer · .NET / C# · Next.js + TypeScript',
    en: 'Full Stack Developer · .NET / C# · Next.js + TypeScript',
  } satisfies Localized,
  /** URL pública definitiva (canonical, hreflang y Open Graph). Debe coincidir con `site` en astro.config.mjs. */
  url: 'https://example.com',
  title: {
    es: 'Deus Ex Code — José Carlos Vilaseca',
    en: 'Deus Ex Code — José Carlos Vilaseca',
  } satisfies Localized,
  description: {
    es: 'Portfolio de José Carlos Vilaseca, Full Stack Developer .NET / C# y Next.js + TypeScript: backend, arquitectura, datos, servicios, cloud y proyectos.',
    en: 'Portfolio of José Carlos Vilaseca, Full Stack Developer .NET / C# and Next.js + TypeScript: backend, architecture, data, services, cloud and projects.',
  } satisfies Localized,
  /** dorado del diseño Deus Ex Code */
  accent: '#E8B04A',
  /** email público (se muestra como alternativa al formulario). Personal, no el de un empleador. */
  email: 'josevilaseca103@gmail.com',
  github: 'https://github.com/Piseis',
  linkedin: 'https://www.linkedin.com/in/jose-vilaseca-15b738290/',
  location: { es: 'La Habana, Cuba', en: 'Havana, Cuba' } satisfies Localized,
} as const;

export const isPlaceholder = (value: string) => value.trim() === '' || value.startsWith('[');

/** href seguro: los placeholders apuntan al formulario de contacto hasta que se rellenen. */
export const hrefOr = (value: string, toHref: (v: string) => string = (v) => v) =>
  isPlaceholder(value) ? '#contact' : toHref(value);

export const emailHref = () => hrefOr(SITE.email, (v) => `mailto:${v}`);
