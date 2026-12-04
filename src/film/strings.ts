/** Textos que dibuja el canvas (decorativos: el mismo contenido está en el HTML), por idioma. */
import type { Lang, Localized } from '../i18n/config';

export interface FilmStrings {
  /** lo que ilumina cada mano de Asura */
  asuraItems: readonly string[];
  /** runas que Thor enciende en el suelo (una tecnología cada una) */
  thorRunes: readonly string[];
  anubisPans: readonly [string, string];
  anubisDbs: ReadonlyArray<readonly [name: string, pan: 0 | 1]>;
  /** servicios que enlaza Quetzalcóatl */
  serviceNodes: readonly string[];
  raOrbit: readonly string[];
  cronosJobs: readonly string[];
}

const common = {
  asuraItems: ['C#', '.NET', 'TypeScript', 'Next.js', 'SQL', 'Python'],
  // fila del fondo (5) y fila de delante (4), de izquierda a derecha; las etiquetas largas, lejos de los bordes (móvil)
  thorRunes: ['C#', 'ASP.NET CORE', 'FASTENDPOINTS', 'EF CORE', '.NET 10', 'NODE.JS', 'FLUENTVALIDATION', 'NESTJS', 'FASTIFY'],
  anubisPans: ['COMMANDS', 'QUERIES'],
  anubisDbs: [['SQL SERVER', 0], ['POSTGRESQL', 1], ['REDIS', 0], ['DATABRICKS', 1]],
  serviceNodes: ['REST', 'SOAP', 'KAFKA', 'OPENAPI', 'GEOTAB'],
  raOrbit: ['AZURE BLOB', 'ENTRA ID', 'COGNITO', 'DOCKER', 'ASPIRE', 'OPENTELEMETRY'],
} as const satisfies Omit<FilmStrings, 'cronosJobs'>;

export const FILM_STRINGS: Localized<FilmStrings> = {
  es: { ...common, cronosJobs: ['SECTOR PÚBLICO', 'AVANGENIO', 'QUESTAR', 'RAPIDSTART'] },
  en: { ...common, cronosJobs: ['PUBLIC SECTOR', 'AVANGENIO', 'QUESTAR', 'RAPIDSTART'] },
};

export const filmStrings = (lang: Lang): FilmStrings => FILM_STRINGS[lang];
