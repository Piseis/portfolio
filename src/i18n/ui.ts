/** Textos de interfaz. Añade aquí cada texto nuevo en los dos idiomas. */
import type { Lang, Localized } from './config';

const UI = {
  skipToContent: { es: 'Saltar al contenido', en: 'Skip to content' },
  skipToContact: { es: 'Saltar al contacto', en: 'Skip to contact' },
  filmLabel: { es: 'Deus Ex Code: la película', en: 'Deus Ex Code: the film' },
  backToTop: { es: 'volver al inicio', en: 'back to top' },
  writeToMe: { es: 'Escríbeme', en: 'Write to me' },
  downloadCv: { es: 'Descargar CV', en: 'Download CV' },
  switchLang: { es: 'English version', en: 'Versión en español' },
  navHome: { es: 'Inicio', en: 'Home' },
  navContact: { es: 'Contacto', en: 'Contact' },
  navSections: { es: 'Secciones', en: 'Sections' },
  navSectionsLabel: { es: 'Secciones de la portada', en: 'Home page sections' },

  contactTitle: { es: 'Hablemos', en: "Let's talk" },
  contactIntro: {
    es: '¿Tienes un proyecto o una oferta? Escríbeme y te respondo lo antes posible.',
    en: 'Have a project or an offer? Write to me and I will get back to you as soon as I can.',
  },
  fieldName: { es: 'Nombre', en: 'Name' },
  fieldEmail: { es: 'Email', en: 'Email' },
  fieldMessage: { es: 'Mensaje', en: 'Message' },
  fieldWebsite: { es: 'No rellenes este campo', en: 'Leave this field empty' },
  send: { es: 'Enviar mensaje', en: 'Send message' },
  sending: { es: 'Enviando…', en: 'Sending…' },
  sent: { es: 'Mensaje enviado. ¡Gracias! Te responderé pronto.', en: 'Message sent. Thank you! I will reply soon.' },
  orWriteTo: { es: 'O escríbeme directamente a', en: 'Or write to me directly at' },

  errInvalid: { es: 'Revisa los campos marcados.', en: 'Please check the highlighted fields.' },
  errRateLimited: {
    es: 'Has enviado varios mensajes seguidos. Prueba de nuevo en unos minutos.',
    en: 'You have sent several messages in a row. Please try again in a few minutes.',
  },
  errUnavailable: {
    es: 'El envío no está disponible ahora mismo. Escríbeme por email, por favor.',
    en: 'Sending is not available right now. Please write to me by email.',
  },
  errSendFailed: {
    es: 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme por email.',
    en: 'The message could not be sent. Please try again or write to me by email.',
  },
  errName: { es: 'Escribe tu nombre (máx. 100 caracteres).', en: 'Enter your name (max. 100 characters).' },
  errEmail: { es: 'Escribe un email válido.', en: 'Enter a valid email.' },
  errMessage: { es: 'Escribe un mensaje de entre 10 y 5.000 caracteres.', en: 'Write a message between 10 and 5,000 characters.' },

  sentTitle: { es: 'Mensaje enviado', en: 'Message sent' },
  errorTitle: { es: 'No se pudo enviar', en: 'It could not be sent' },
  back: { es: 'Volver al inicio', en: 'Back to home' },
  notFoundTitle: { es: 'Página no encontrada', en: 'Page not found' },
} satisfies Record<string, Localized>;

export type UiKey = keyof typeof UI;

export const useT = (lang: Lang) => (key: UiKey) => UI[key][lang];
