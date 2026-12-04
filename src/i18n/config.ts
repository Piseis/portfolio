/**
 * Idiomas del sitio. Español en la raíz (/), inglés bajo /en/.
 * Debe coincidir con `i18n` en astro.config.mjs.
 */
export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'es';

/** Un texto en todos los idiomas. TypeScript obliga a no dejarse ninguno. */
export type Localized<T = string> = Record<Lang, T>;

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es');

const prefix = (lang: Lang) => (lang === DEFAULT_LANG ? '' : `/${lang}`);

/** Rutas del sitio por idioma. Para enlazar siempre por aquí, nunca con rutas escritas a mano. */
export const routes = {
  home: (lang: Lang) => `${prefix(lang)}/`,
  contactSent: (lang: Lang) => `${prefix(lang)}/${lang === 'es' ? 'contacto/enviado' : 'contact/sent'}/`,
  contactError: (lang: Lang) => `${prefix(lang)}/${lang === 'es' ? 'contacto/error' : 'contact/error'}/`,
  /** CV en HTML (fuente del PDF) */
  cvPage: (lang: Lang) => `${prefix(lang)}/cv/`,
  /** CV en PDF descargable (lo genera scripts/cv-pdf.mjs) */
  cvPdf: (lang: Lang) => `/cv/jose-carlos-vilaseca-${lang}.pdf`,
};

export const LOCALE_TAG: Localized = { es: 'es_ES', en: 'en_US' };
