/**
 * Contenido del CV (fuente de los PDF descargables). El inglés es el texto del CV original;
 * el español, su traducción. Regenera los PDF tras cambiar algo: ver README ("CV en PDF").
 * Datos de contacto: los de src/config/site.ts (sin teléfono ni email de empleadores).
 */
import type { Localized } from '../i18n/config';

export interface CvJob {
  role: Localized;
  company: Localized;
  /** fechas; vacío si el CV no las indica */
  period?: Localized;
  bullets: Localized<string[]>;
}

export const CV = {
  name: 'José Carlos Vilaseca Illnait',
  headings: {
    summary: { es: 'Perfil', en: 'Summary' },
    skills: { es: 'Habilidades técnicas', en: 'Skills' },
    experience: { es: 'Experiencia', en: 'Experience' },
    education: { es: 'Formación', en: 'Education' },
    softSkills: { es: 'Habilidades personales', en: 'Soft skills' },
    languages: { es: 'Idiomas', en: 'Languages' },
  } satisfies Record<string, Localized>,

  summary: {
    es: 'Ingeniero Informático por la Universidad Tecnológica de La Habana José Antonio Echeverría (CUJAE), con más de cuatro años de experiencia como desarrollador Full Stack construyendo aplicaciones web con .NET / C# y React con TypeScript. Experiencia con .NET Core hasta .NET 10, EF Core, servicios web REST/JSON y SOAP/XML, y bases de datos SQL Server y PostgreSQL, incluida la migración de aplicaciones heredadas en ASP.NET MVC y ASP.NET Web Forms a React y .NET Core. Trabajo reciente en una plataforma de conversión de nóminas construida con FastEndpoints, CQRS, Aspire, Entra ID y Azure Blob Storage. Práctico, orientado al rendimiento y rápido adaptándome a nuevos frameworks y bases de código.',
    en: 'Computer Engineer from the Technological University of Havana José Antonio Echeverría (CUJAE), with more than four years of experience as a Full Stack Developer building web applications with .NET / C# and React with TypeScript. Experienced in .NET Core through .NET 10, EF Core, REST/JSON and SOAP/XML web services, and SQL Server and PostgreSQL databases, including the migration of legacy ASP.NET MVC and ASP.NET Web Forms applications to React and .NET Core. Recent work on a payroll conversion platform built with FastEndpoints, CQRS, Aspire, Entra ID and Azure Blob Storage. Practical, performance-oriented and quick to adapt to new frameworks and codebases.',
  } satisfies Localized,

  skills: [
    { label: { es: 'Lenguajes', en: 'Languages' }, items: { es: 'C#, JavaScript, TypeScript, SQL, Python, HTML, CSS', en: 'C#, JavaScript, TypeScript, SQL, Python, HTML, CSS' } },
    {
      label: { es: 'Backend', en: 'Backend' },
      items: {
        es: '.NET 10 / .NET Core, ASP.NET Core, EF Core, FastEndpoints, FluentValidation, .NET Framework, Node.js, NestJS, Fastify, ASP.NET MVC (básico), ASP.NET Web Forms (básico)',
        en: '.NET 10 / .NET Core, ASP.NET Core, EF Core, FastEndpoints, FluentValidation, .NET Framework, Node.js, NestJS, Fastify, ASP.NET MVC (basic), ASP.NET Web Forms (basic)',
      },
    },
    { label: { es: 'Arquitectura', en: 'Architecture' }, items: { es: 'CQRS, vertical slice architecture, background workers', en: 'CQRS, vertical slice architecture, background workers' } },
    { label: { es: 'Servicios web', en: 'Web Services' }, items: { es: 'APIs REST/JSON, servicios SOAP/XML, OpenAPI/Scalar', en: 'REST/JSON APIs, SOAP/XML services, OpenAPI/Scalar' } },
    {
      label: { es: 'Frontend', en: 'Frontend' },
      items: {
        es: 'React con TypeScript, Next.js, React Hook Form, Zod, shadcn/ui, Tailwind CSS, react-i18next, next-intl, HTML5, CSS3, JavaScript',
        en: 'React with TypeScript, Next.js, React Hook Form, Zod, shadcn/ui, Tailwind CSS, react-i18next, next-intl, HTML5, CSS3, JavaScript',
      },
    },
    { label: { es: 'Bases de datos', en: 'Databases' }, items: { es: 'SQL Server, PostgreSQL, EF Core, Drizzle ORM, TypeORM, Databricks (Spark SQL), Redis', en: 'SQL Server, PostgreSQL, EF Core, Drizzle ORM, TypeORM, Databricks (Spark SQL), Redis' } },
    {
      label: { es: 'Cloud y autenticación', en: 'Cloud and Authentication' },
      items: { es: 'Microsoft Entra ID, AWS Cognito, Keycloak (SSO), NextAuth, autorización por roles, Azure Blob Storage', en: 'Microsoft Entra ID, AWS Cognito, Keycloak (SSO), NextAuth, role-based authorization, Azure Blob Storage' },
    },
    { label: { es: 'Testing y monitorización', en: 'Testing and Monitoring' }, items: { es: 'xUnit, FluentAssertions, Vitest, OpenTelemetry, health checks', en: 'xUnit, FluentAssertions, Vitest, OpenTelemetry, health checks' } },
    { label: { es: 'Entrega y mensajería', en: 'Delivery and Messaging' }, items: { es: 'Aspire, Docker, Turborepo, Kafka, Git', en: 'Aspire, Docker, Turborepo, Kafka, Git' } },
  ] satisfies Array<{ label: Localized; items: Localized }>,

  experience: [
    {
      role: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
      company: { es: 'ResNav', en: 'ResNav' },
      period: { es: 'jun. 2026 – sep. 2026', en: 'Jun 2026 – Sep 2026' },
      bullets: {
        es: [
          'Contribuí a una plataforma full stack de conversión de nóminas: API en C#/.NET 10 con FastEndpoints, CQRS, vertical slices y FluentValidation, y frontend en Next.js 16 + React 19 con TypeScript y Tailwind.',
          'Usé EF Core y SQL Server para la persistencia, las migraciones y el aislamiento de la base de datos de cada caso.',
          'Orquesté la API, los workers, SQL Server, el emulador de blobs y el frontend en Next.js con Aspire.',
          'Integré Entra ID, autorización por roles y Azure Blob Storage para documentos y exportaciones.',
          'Implementé el procesamiento de documentos en segundo plano, la validación, la conciliación y la exportación a hojas de cálculo.',
          'Usé OpenAPI/Scalar, OpenTelemetry, health checks, xUnit, FluentAssertions, Vitest y Playwright.',
        ],
        en: [
          'Contributed to a full stack payroll conversion platform: a C#/.NET 10 API using FastEndpoints, CQRS, vertical slices and FluentValidation, and a Next.js 16 + React 19 frontend with TypeScript and Tailwind.',
          'Used EF Core and SQL Server for persistence, migrations and case database isolation.',
          'Orchestrated the API, workers, SQL Server, blob emulator and Next.js frontend with Aspire.',
          'Integrated Entra ID, role-based authorization and Azure Blob Storage for documents and exports.',
          'Implemented background document processing, validation, reconciliation and spreadsheet exports.',
          'Used OpenAPI/Scalar, OpenTelemetry, health checks, xUnit, FluentAssertions, Vitest and Playwright.',
        ],
      },
    },
    {
      role: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
      company: { es: 'Questar', en: 'Questar' },
      period: { es: 'dic. 2025 – may. 2026', en: 'Dec 2025 – May 2026' },
      bullets: {
        es: [
          'Desarrollé funcionalidades de una plataforma de gestión de flotas con frontend en React 19 + TypeScript y una API BFF en Node.js/Fastify sobre PostgreSQL, TypeORM y Databricks (Spark SQL).',
          'Desarrollé la gestión de usuarios, invitaciones y onboarding con AWS Cognito, con activación, desactivación y borrado lógico.',
          'Implementé la gestión de facturación con informes multiorganización, consulta de jobs asíncronos y exportación CSV, además de informes PDF del estado de los vehículos generados en el cliente.',
          'Añadí español, hebreo y portugués con react-i18next, incluidos los layouts de derecha a izquierda, y mejoré la accesibilidad WCAG.',
          'Integré la API de Geotab con caché de respuestas, cola para respetar los límites de peticiones y trazas con OpenTelemetry.',
        ],
        en: [
          'Built features for a fleet management platform with a React 19 + TypeScript frontend and a Node.js/Fastify BFF API over PostgreSQL, TypeORM and Databricks (Spark SQL).',
          'Developed user management, invitation and onboarding flows with AWS Cognito, including activation, deactivation and soft-delete.',
          'Implemented billing management with multi-organization reports, asynchronous job polling and CSV export, plus client-side PDF vehicle health reports.',
          'Added Spanish, Hebrew and Portuguese support with react-i18next, including right-to-left layouts, and improved WCAG accessibility.',
          'Integrated the Geotab API with response caching, rate-limit queuing and OpenTelemetry tracing.',
        ],
      },
    },
    {
      role: { es: 'Desarrollador Frontend', en: 'Frontend Developer' },
      company: { es: 'Avangenio', en: 'Avangenio' },
      period: { es: 'jul. 2025 – actualidad', en: 'Jul 2025 – Present' },
      bullets: {
        es: [
          'Construí el frontend en Next.js de una plataforma de contratación hotelera respaldada por una API REST en .NET, con React, TypeScript, shadcn/ui y Tailwind CSS.',
          'Desarrollé los módulos de contratos, anexos y tarifas: tarifas por hotel, habitaciones, suplementos y reducciones con reglas de cálculo de precios.',
          'Construí formularios complejos con React Hook Form y Zod, con guardado de borradores bajo validación parcial y gestión de errores por pestaña.',
          'Implementé las vistas de catálogos (monedas, tipos de cambio, mercados, destinos, marcas hoteleras, condiciones de pago) con paginación en servidor.',
          'Añadí internacionalización con next-intl en vistas, esquemas de validación y contenido multilingüe.',
          'Construí CAB y AvangTalent, plataformas de evaluación psicométrica (DISC, Big Five, BESSI): monorepos Turborepo con Next.js 16, Server Actions, Drizzle + PostgreSQL, SSO con Keycloak y despliegue con Docker.',
        ],
        en: [
          'Built the Next.js frontend of a hotel contracting platform backed by a .NET REST API, using React, TypeScript, shadcn/ui and Tailwind CSS.',
          'Developed contract, annex and rate management modules, including per-hotel rates, rooms, supplements and reductions with price calculation rules.',
          'Built complex forms with React Hook Form and Zod, with draft saving under partial validation and per-tab error handling.',
          'Implemented catalog management views (currencies, exchange rates, markets, destinations, hotel brands, payment conditions) with server-side pagination.',
          'Added internationalization with next-intl across views, validation schemas and multilingual content.',
          'Built CAB and AvangTalent, psychometric assessment platforms (DISC, Big Five, BESSI): Turborepo monorepos with Next.js 16, Server Actions, Drizzle + PostgreSQL, Keycloak SSO and Docker deployments.',
        ],
      },
    },
    {
      role: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
      company: { es: 'Organización del sector público', en: 'Public Sector Organization' },
      period: { es: '2021 – 2025', en: '2021 – 2025' },
      bullets: {
        es: [
          'Desarrollé aplicaciones web de punta a punta, con backends en .NET Core / C# y frontends en React con TypeScript.',
          'Migré aplicaciones heredadas en ASP.NET MVC y ASP.NET Web Forms a un frontend en React y un backend en .NET Core.',
          'Desarrollé e integré servicios web, exponiendo y consumiendo interfaces REST/JSON y SOAP/XML.',
          'Diseñé esquemas y escribí consultas para bases de datos SQL Server y PostgreSQL.',
          'Desplegué servicios con Docker e integré mensajería asíncrona con Kafka.',
          'Presenté resultados del trabajo en eventos científicos.',
        ],
        en: [
          'Developed web applications end to end, with .NET Core / C# backends and React with TypeScript frontends.',
          'Migrated legacy ASP.NET MVC and ASP.NET Web Forms applications to a React frontend and a .NET Core backend.',
          'Developed and integrated web services, exposing and consuming REST/JSON and SOAP/XML interfaces.',
          'Designed schemas and wrote queries for SQL Server and PostgreSQL databases.',
          'Deployed services with Docker and integrated asynchronous messaging with Kafka.',
          'Presented work results at scientific events.',
        ],
      },
    },
  ] satisfies CvJob[],

  education: {
    title: { es: 'Ingeniería Informática', en: 'Computer Engineering' },
    place: { es: 'CUJAE, La Habana', en: 'CUJAE, Havana' },
    years: '2017 – 2021',
  },

  softSkills: [
    { name: { es: 'Adaptabilidad', en: 'Adaptability' }, text: { es: 'Aprendo rápido nuevos frameworks y tecnologías.', en: 'Pick up new frameworks and technologies quickly.' } },
    { name: { es: 'Rendimiento', en: 'Performance Focus' }, text: { es: 'Enfoque práctico orientado a software eficiente y fiable.', en: 'Take a practical approach aimed at efficient, reliable software.' } },
    { name: { es: 'Colaboración', en: 'Collaboration' }, text: { es: 'Trabajo con equipos en todo el ciclo de desarrollo web.', en: 'Work with teams across the full web development lifecycle.' } },
    { name: { es: 'Comunicación', en: 'Communication' }, text: { es: 'Presento resultados técnicos ante audiencias especializadas.', en: 'Present technical results to specialist audiences.' } },
  ] satisfies Array<{ name: Localized; text: Localized }>,

  languages: [
    { name: { es: 'Español', en: 'Spanish' }, level: { es: 'Nativo', en: 'Native' } },
    { name: { es: 'Inglés', en: 'English' }, level: { es: 'Intermedio', en: 'Intermediate' } },
  ] satisfies Array<{ name: Localized; level: Localized }>,
};
