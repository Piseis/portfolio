/**
 * Guion de la película "Deus Ex Code": textos HTML (en todos los idiomas) y cuándo aparecen.
 * Rango "a,b,c,d": entra de a→b, se mantiene, sale de c→d. Por defecto se mide con el tiempo de los
 * dioses `p`; con `space: 'p'` se mide con el scroll real (pasillo de proyectos). Ver src/film/core/timeline.ts.
 * Fuente: docs/fixtures/deus-ex-code/ (brief y prototipo).
 */
import { restingProgress, type Fx } from '../film/overlays';
import type { Localized } from '../i18n/config';
import { P1, P2, parseRange, unumap, ZEUS, type Range } from '../film/core/timeline';

/** Rango medido con el scroll real, relativo al inicio (P1) o al final (P2) del pasillo. */
const inCorridor = (a: number, b: number, c: number, d: number, fromEnd = false) =>
  [P1 + a, P1 + b, (fromEnd ? P2 : P1) + c, (fromEnd ? P2 : P1) + d].map((n) => n.toFixed(4)).join(',');

export interface Timed { fx: Fx; r: string; space?: 'p' }
export interface TimedText extends Timed { text: Localized }

/** Nombre de la sección en la esquina superior derecha. */
export const SECTION_LABELS: TimedText[] = [
  { text: { es: 'SOBRE MÍ · STACK', en: 'ABOUT · STACK' }, fx: 'fade', r: '0.055,0.07,0.2,0.215' },
  { text: { es: 'BACKEND', en: 'BACKEND' }, fx: 'fade', r: '0.215,0.23,0.32,0.335' },
  { text: { es: 'ARQUITECTURA Y DATOS', en: 'ARCHITECTURE & DATA' }, fx: 'fade', r: '0.335,0.35,0.43,0.445' },
  { text: { es: 'SERVICIOS', en: 'SERVICES' }, fx: 'fade', r: '0.445,0.46,0.54,0.555' },
  { text: { es: 'CLOUD', en: 'CLOUD' }, fx: 'fade', r: '0.555,0.57,0.65,0.665' },
  { text: { es: 'TRAYECTORIA', en: 'CAREER' }, fx: 'fade', r: '0.665,0.68,0.785,0.8' },
  { text: { es: 'PROYECTOS', en: 'PROJECTS' }, fx: 'fade', space: 'p', r: inCorridor(-0.003, 0.01, -0.006, 0.004, true) },
  { text: { es: 'CONTACTO', en: 'CONTACT' }, fx: 'fade', r: '0.81,0.825,2,3' },
];

export const TITLES = {
  author: { text: { es: 'JOSÉ CARLOS VILASECA', en: 'JOSÉ CARLOS VILASECA' }, fx: 'rise', r: '-1,0,0.02,0.04' },
  title: { text: { es: 'DEUS EX CODE', en: 'DEUS EX CODE' }, fx: 'scale', r: '-1,0,0.04,0.062' },
  tagline: {
    text: { es: 'Un portfolio forjado entre dioses · Full Stack .NET / Next.js', en: 'A portfolio forged among gods · Full Stack .NET / Next.js' },
    fx: 'rise',
    r: '-1,0,0.03,0.055',
  },
  hint: { text: { es: 'DESCIENDE PARA INVOCARLOS ▼', en: 'SCROLL DOWN TO SUMMON THEM ▼' }, fx: 'rise', r: '-1,0,0.008,0.025' },
} satisfies Record<string, TimedText>;

/** Piezas de un subtítulo: antetítulo, titular, párrafo (o lista de tecnologías en mono) y puestos. */
export type CaptionItem = Timed &
  (
    | { kind: 'kicker'; text: Localized }
    | { kind: 'heading'; text: Localized }
    | { kind: 'body'; text: Localized; mono?: boolean }
    | { kind: 'job'; company: Localized; period?: Localized; text: Localized }
  );

export interface Caption {
  id: string;
  /** color del antetítulo (el del dios de la sección) */
  color: string;
  /** qué muestra la animación (el canvas es decorativo: esto lo cuenta en texto) */
  describe: Localized;
  gap?: number;
  items: CaptionItem[];
}

export const CAPTIONS: Caption[] = [
  {
    id: 'about',
    color: '#FFB36B',
    describe: {
      es: 'Asura, un dios de tres caras, surge de la oscuridad rodeado de un halo de llamas.',
      en: 'Asura, a three-faced god, rises from the darkness surrounded by a halo of flames.',
    },
    items: [
      { kind: 'kicker', text: { es: '01 — SOBRE MÍ', en: '01 — ABOUT ME' }, fx: 'rise', r: '0.065,0.08,0.115,0.125' },
      { kind: 'heading', text: { es: 'Soy José Carlos Vilaseca.', en: "I'm José Carlos Vilaseca." }, fx: 'rise', r: '0.069,0.084,0.115,0.125' },
      {
        kind: 'body',
        text: {
          es: 'Ingeniero Informático por la CUJAE (2017–2021). Más de cuatro años como Full Stack Developer en La Habana.',
          en: 'Computer Engineer from CUJAE (2017–2021). More than four years as a Full Stack Developer in Havana.',
        },
        fx: 'rise',
        r: '0.073,0.088,0.115,0.125',
      },
    ],
  },
  {
    id: 'stack',
    color: '#FFB36B',
    describe: {
      es: 'Asura levanta sus seis brazos uno a uno; cada mano ilumina una tecnología: C#, .NET, TypeScript, Next.js, SQL y Python.',
      en: 'Asura raises its six arms one by one; each hand lights up a technology: C#, .NET, TypeScript, Next.js, SQL and Python.',
    },
    items: [
      { kind: 'kicker', text: { es: '02 — STACK', en: '02 — STACK' }, fx: 'rise', r: '0.125,0.14,0.195,0.21' },
      { kind: 'heading', text: { es: 'Seis brazos, un stack.', en: 'Six arms, one stack.' }, fx: 'rise', r: '0.129,0.144,0.195,0.21' },
      {
        kind: 'body',
        text: {
          es: 'Escribo en C#, TypeScript, JavaScript, SQL y Python. Lo que uso a diario:',
          en: 'I write C#, TypeScript, JavaScript, SQL and Python. What I use every day:',
        },
        fx: 'rise',
        r: '0.133,0.148,0.195,0.21',
      },
      {
        kind: 'body',
        mono: true,
        text: {
          es: '.NET 10 · ASP.NET Core · Next.js · React · Node.js · Tailwind CSS · EF Core · Drizzle · PostgreSQL · SQL Server · Keycloak · Docker · Turborepo',
          en: '.NET 10 · ASP.NET Core · Next.js · React · Node.js · Tailwind CSS · EF Core · Drizzle · PostgreSQL · SQL Server · Keycloak · Docker · Turborepo',
        },
        fx: 'rise',
        r: '0.137,0.152,0.195,0.21',
      },
    ],
  },
  {
    id: 'backend',
    color: '#9CC2FF',
    describe: {
      es: 'Thor alza el martillo cargado de rayos y golpea el suelo; el suelo se agrieta y por cada grieta se enciende una runa con una tecnología del backend.',
      en: 'Thor raises the lightning-charged hammer and strikes the ground; the floor cracks and each crack lights up a rune with a backend technology.',
    },
    items: [
      { kind: 'kicker', text: { es: '03 — BACKEND', en: '03 — BACKEND' }, fx: 'rise', r: '0.22,0.235,0.315,0.33' },
      { kind: 'heading', text: { es: 'Un backend que golpea fuerte.', en: 'A backend that hits hard.' }, fx: 'rise', r: '0.224,0.239,0.315,0.33' },
      {
        kind: 'body',
        mono: true,
        text: {
          es: 'C# · .NET 10 · ASP.NET Core · EF Core · FastEndpoints · FluentValidation · Node.js · NestJS · Fastify',
          en: 'C# · .NET 10 · ASP.NET Core · EF Core · FastEndpoints · FluentValidation · Node.js · NestJS · Fastify',
        },
        fx: 'rise',
        r: '0.228,0.243,0.315,0.33',
      },
    ],
  },
  {
    id: 'architecture',
    color: '#FFC96A',
    describe: {
      es: 'Anubis sostiene una balanza con COMMANDS y QUERIES; caen cilindros de bases de datos (SQL Server, PostgreSQL, Redis, Databricks) y la balanza queda en equilibrio.',
      en: 'Anubis holds a scale with COMMANDS and QUERIES; database cylinders fall (SQL Server, PostgreSQL, Redis, Databricks) and the scale ends up balanced.',
    },
    items: [
      { kind: 'kicker', text: { es: '04 — ARQUITECTURA Y DATOS', en: '04 — ARCHITECTURE & DATA' }, fx: 'rise', r: '0.34,0.355,0.425,0.44' },
      { kind: 'heading', text: { es: 'Cada consulta, en equilibrio.', en: 'Every query, in balance.' }, fx: 'rise', r: '0.344,0.359,0.425,0.44' },
      {
        kind: 'body',
        text: {
          es: 'CQRS con comandos y consultas separados, vertical slices y background workers. SQL Server, PostgreSQL, Redis y Databricks.',
          en: 'CQRS with separate commands and queries, vertical slices and background workers. SQL Server, PostgreSQL, Redis and Databricks.',
        },
        fx: 'rise',
        r: '0.348,0.363,0.425,0.44',
      },
    ],
  },
  {
    id: 'services',
    color: '#6FE0C0',
    describe: {
      es: 'Quetzalcóatl, la serpiente emplumada, sale de la tierra y atraviesa cinco anillos que se encienden a su paso: REST, SOAP, Kafka, OpenAPI y Geotab. Su cuerpo los une y lo recorren mensajes de luz.',
      en: 'Quetzalcóatl, the feathered serpent, rises from the earth and threads through five rings that light up as it passes: REST, SOAP, Kafka, OpenAPI and Geotab. Its body links them and messages of light run along it.',
    },
    items: [
      { kind: 'kicker', text: { es: '05 — SERVICIOS E INTEGRACIONES', en: '05 — SERVICES & INTEGRATIONS' }, fx: 'rise', r: '0.45,0.465,0.535,0.55' },
      { kind: 'heading', text: { es: 'Servicios que se entienden.', en: 'Services that understand each other.' }, fx: 'rise', r: '0.454,0.469,0.535,0.55' },
      {
        kind: 'body',
        text: {
          es: 'APIs REST/JSON y SOAP/XML, OpenAPI/Scalar, mensajería con Kafka e integraciones como la API de Geotab.',
          en: 'REST/JSON and SOAP/XML APIs, OpenAPI/Scalar, messaging with Kafka and integrations such as the Geotab API.',
        },
        fx: 'rise',
        r: '0.458,0.473,0.535,0.55',
      },
    ],
  },
  {
    id: 'cloud',
    color: '#FFC46A',
    describe: {
      es: 'Ra alza los brazos, el sol se enciende y los servicios cloud orbitan a su alrededor.',
      en: 'Ra raises his arms, the sun ignites and the cloud services orbit around him.',
    },
    items: [
      { kind: 'kicker', text: { es: '06 — CLOUD Y DEVOPS', en: '06 — CLOUD & DEVOPS' }, fx: 'rise', r: '0.56,0.575,0.645,0.66' },
      { kind: 'heading', text: { es: 'Luz sobre la nube.', en: 'Light over the cloud.' }, fx: 'rise', r: '0.564,0.579,0.645,0.66' },
      {
        kind: 'body',
        text: {
          es: 'Azure Blob Storage, Microsoft Entra ID, AWS Cognito y autorización por roles. Docker y Aspire para orquestar, OpenTelemetry para verlo todo.',
          en: 'Azure Blob Storage, Microsoft Entra ID, AWS Cognito and role-based authorization. Docker and Aspire to orchestrate, OpenTelemetry to see it all.',
        },
        fx: 'rise',
        r: '0.568,0.583,0.645,0.66',
      },
    ],
  },
  {
    id: 'career',
    color: '#E6C88A',
    gap: 13,
    describe: {
      es: 'Cronos gira un reloj de arena; un arco del tiempo enciende cada trabajo en orden.',
      en: 'Cronos turns an hourglass; an arc of time lights up each job in order.',
    },
    items: [
      { kind: 'kicker', text: { es: '07 — TRAYECTORIA', en: '07 — CAREER' }, fx: 'rise', r: '0.67,0.685,0.785,0.8' },
      { kind: 'heading', text: { es: 'Trayectoria.', en: 'Career.' }, fx: 'rise', r: '0.673,0.688,0.785,0.8' },
      {
        kind: 'job',
        company: { es: 'Sector público', en: 'Public sector' },
        period: { es: '2021 – 2025', en: '2021 – 2025' },
        text: { es: 'Full Stack · migración de ASP.NET MVC y Web Forms a React + .NET Core', en: 'Full Stack · migrating ASP.NET MVC and Web Forms to React + .NET Core' },
        fx: 'rise',
        r: '0.69,0.705,0.785,0.8',
      },
      {
        kind: 'job',
        company: { es: 'Avangenio', en: 'Avangenio' },
        period: { es: 'jul 2025 – actualidad', en: 'Jul 2025 – present' },
        text: { es: 'Frontend · Next.js, shadcn/ui, Tailwind', en: 'Frontend · Next.js, shadcn/ui, Tailwind' },
        fx: 'rise',
        r: '0.712,0.727,0.785,0.8',
      },
      {
        kind: 'job',
        company: { es: 'Questar', en: 'Questar' },
        period: { es: 'dic 2025 – may 2026', en: 'Dec 2025 – May 2026' },
        text: { es: 'Full Stack · React 19, Fastify, PostgreSQL, Databricks', en: 'Full Stack · React 19, Fastify, PostgreSQL, Databricks' },
        fx: 'rise',
        r: '0.734,0.749,0.785,0.8',
      },
      {
        kind: 'job',
        company: { es: 'ResNav', en: 'ResNav' },
        period: { es: 'jun – sep 2026', en: 'Jun – Sep 2026' },
        text: { es: 'Full Stack · plataforma de conversión de nóminas en .NET 10 y Next.js', en: 'Full Stack · payroll conversion platform in .NET 10 and Next.js' },
        fx: 'rise',
        r: '0.756,0.771,0.785,0.8',
      },
    ],
  },
];

export const PROJECTS_INTRO = {
  kicker: { text: { es: '08 — PROYECTOS', en: '08 — PROJECTS' }, fx: 'rise', space: 'p', r: inCorridor(-0.003, 0.005, 0.011, 0.018) },
  heading: { text: { es: 'Lo que he construido', en: "What I've built" }, fx: 'rise', space: 'p', r: inCorridor(-0.002, 0.006, 0.011, 0.018) },
} satisfies Record<string, TimedText>;

export interface Project {
  company: Localized;
  title: Localized;
  text: Localized;
  stack: string[];
}

/** Pergaminos del pasillo (sección 08), en orden. Uno por parada de la cámara (FQ): si cambian, ajustar FQ, P1 y P2. */
export const PROJECTS: Project[] = [
  {
    company: { es: 'ResNav', en: 'ResNav' },
    title: { es: 'Plataforma de conversión de nóminas', en: 'Payroll conversion platform' },
    text: {
      es: 'Plataforma full stack: API en C#/.NET 10 con FastEndpoints, CQRS y vertical slices (procesamiento de documentos en segundo plano, validación, conciliación y exportación a hojas de cálculo) y frontend en Next.js 16 + React 19 con TypeScript, Tailwind y shadcn/ui, todo orquestado con Aspire.',
      en: 'A full stack platform: a C#/.NET 10 API with FastEndpoints, CQRS and vertical slices (background document processing, validation, reconciliation and spreadsheet exports) and a Next.js 16 + React 19 frontend with TypeScript, Tailwind and shadcn/ui, all orchestrated with Aspire.',
    },
    stack: ['C#', '.NET 10', 'FastEndpoints', 'CQRS', 'EF Core', 'SQL Server', 'Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS', 'Aspire', 'Entra ID', 'Azure Blob Storage', 'Playwright'],
  },
  {
    company: { es: 'Questar', en: 'Questar' },
    title: { es: 'Plataforma de gestión de flotas', en: 'Fleet management platform' },
    text: {
      es: 'Frontend en React 19 + TypeScript con una API BFF en Node.js/Fastify: usuarios e invitaciones con AWS Cognito, facturación multiorganización con exportación CSV, informes PDF de salud de vehículos, soporte en español, hebreo (RTL) y portugués, e integración con la API de Geotab.',
      en: 'A React 19 + TypeScript frontend with a Node.js/Fastify BFF API: users and invitations with AWS Cognito, multi-organization billing with CSV export, PDF vehicle health reports, Spanish, Hebrew (RTL) and Portuguese support, and integration with the Geotab API.',
    },
    stack: ['React 19', 'TypeScript', 'Node.js', 'Fastify', 'PostgreSQL', 'TypeORM', 'Databricks', 'AWS Cognito', 'react-i18next', 'OpenTelemetry'],
  },
  {
    company: { es: 'Avangenio', en: 'Avangenio' },
    title: { es: 'Plataforma de contratación hotelera', en: 'Hotel contracting platform' },
    text: {
      es: 'Frontend en Next.js sobre una API REST en .NET: contratos, anexos y tarifas con reglas de cálculo de precios, formularios complejos con guardado de borradores y catálogos con paginación en servidor.',
      en: 'A Next.js frontend over a .NET REST API: contracts, annexes and rates with price calculation rules, complex forms with draft saving and catalogs with server-side pagination.',
    },
    stack: ['Next.js', 'React', 'TypeScript', 'shadcn/ui', 'Tailwind CSS', 'React Hook Form', 'Zod', 'next-intl'],
  },
  {
    company: { es: 'Avangport (Avangenio)', en: 'Avangport (Avangenio)' },
    title: { es: 'Plataforma de gestión de importaciones', en: 'Import management platform' },
    text: {
      es: 'Portal de clientes y backoffice en Next.js + TypeScript sobre una API en FastAPI: alta de clientes por pasos con subida y validación de documentos, aprobación o rechazo de sus datos en el backoffice, solicitudes de importación con productos, proveedores y borradores, historial de cambios con filtros y generación de PDF.',
      en: 'Client portal and back office in Next.js + TypeScript over a FastAPI API: step-by-step client onboarding with document upload and validation, approval or rejection of their data in the back office, import requests with products, suppliers and drafts, change history with filters and PDF generation.',
    },
    stack: ['Next.js', 'React 19', 'TypeScript', 'React Hook Form', 'Zod', 'NextAuth', 'next-intl', 'TanStack Table', 'shadcn/ui', 'Tailwind CSS', 'React PDF'],
  },
  {
    company: { es: 'CAB · AvangTalent (Avangenio)', en: 'CAB · AvangTalent (Avangenio)' },
    title: { es: 'Plataformas de evaluación psicométrica', en: 'Psychometric assessment platforms' },
    text: {
      es: 'Dos monorepos Turborepo con Next.js 16: una app donde se responde el test (DISC por enlace de un solo uso; Big Five y BESSI con la cuenta corporativa en Keycloak) y un backoffice con SSO para gestionar evaluados, resultados y reintentos, más una API de resultados para los jefes de proyecto. Lógica en Server Actions, PostgreSQL con Drizzle y despliegue con Docker.',
      en: 'Two Turborepo monorepos with Next.js 16: an app where people take the test (DISC through a single-use link; Big Five and BESSI with their corporate Keycloak account) and a back office with SSO to manage evaluees, results and retakes, plus a results API for project managers. Logic in Server Actions, PostgreSQL with Drizzle and Docker deployments.',
    },
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Turborepo', 'Server Actions', 'Drizzle ORM', 'PostgreSQL', 'Keycloak', 'NextAuth', 'React Hook Form', 'Zod', 'shadcn/ui', 'Docker'],
  },
];

export const CONTACT: {
  kicker: TimedText;
  line: TimedText;
  name: Timed;
  /** rol y ubicación (de SITE) */
  about: Timed;
  links: Timed;
} = {
  kicker: { text: { es: '09 — CONTACTO', en: '09 — CONTACT' }, fx: 'rise', r: '0.815,0.83,0.885,0.893' },
  line: { text: { es: 'Y el rey de los dioses firmó la obra…', en: 'And the king of the gods signed the work…' }, fx: 'rise', r: '0.82,0.835,0.885,0.893' },
  name: { fx: 'slam', r: '0.912,0.921,2,3' },
  about: { fx: 'rise', r: '0.926,0.941,2,3' },
  links: { fx: 'rise', r: '0.936,0.951,2,3' },
};

export const CONTACT_DESCRIBE: Localized = {
  es: 'Tormenta: Zeus alza el rayo y lo lanza desde la mano; en el impacto, con onda, chispas y grietas, aparece el nombre.',
  en: 'A storm: Zeus raises the lightning bolt and hurls it from his hand; on impact, with a shockwave, sparks and cracks, the name appears.',
};

/**
 * Índice de la película (menú «Secciones»). `href`: ancla en el documento lineal (sin JS). Con JS, todo
 * en scroll real `P`: `from`, donde empieza la sección (para marcar la actual); `land`, donde aterriza el
 * salto (la sección aún no ha entrado, para verla entrar); `at`, donde se ve del todo. Se calcula desde
 * los rangos del guion: si cambian, el menú los sigue.
 */
export interface Chapter { href: string; label: Localized; from: number; land: number; at: number }

const toScroll = (x: Timed, pick: (r: Range) => number) => {
  const v = pick(parseRange(x.r));
  return x.space === 'p' ? v : unumap(v);
};
const start = (r: Range) => r[0];

export const CHAPTERS: Chapter[] = [
  ...CAPTIONS.map((c) => {
    const kicker = c.items.find((it) => it.kind === 'kicker')!;
    const heading = c.items.find((it) => it.kind === 'heading')!;
    const from = toScroll(kicker, start);
    return { href: `#sec-${c.id}`, label: kicker.text, from, land: from, at: toScroll(heading, restingProgress) };
  }),
  (() => {
    const from = toScroll(PROJECTS_INTRO.kicker, start);
    return { href: '#projects-title', label: PROJECTS_INTRO.kicker.text, from, land: from, at: toScroll(PROJECTS_INTRO.heading, restingProgress) };
  })(),
  // Contacto: aterriza justo antes del impacto del rayo y llega a cuando ya están el nombre y los botones.
  { href: '#credits-title', label: CONTACT.kicker.text, from: toScroll(CONTACT.kicker, start), land: unumap(ZEUS.hit - 0.012), at: toScroll(CONTACT.links, restingProgress) },
];
