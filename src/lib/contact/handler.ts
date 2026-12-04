/**
 * Lógica del endpoint POST /api/contact, sin dependencias de Astro para poder testearla.
 *
 * - Acepta form-urlencoded/multipart (formulario sin JS) o JSON (formulario con JS).
 * - Sin JS responde con una redirección 303 a la página de enviado/error; con `Accept: application/json`,
 *   responde JSON: { ok: true } o { ok: false, error, fields? }.
 * - Campo trampa `website` (honeypot): si viene relleno se responde como si hubiera ido bien y no se envía.
 */
import { DEFAULT_LANG, isLang, routes, type Lang } from '../../i18n/config';
import { buildContactEmail } from './email';
import type { Mailer } from './mailer';
import type { RateLimiter } from './rate-limit';
import { validateContact, type ContactField } from './schema';

export type ContactError = 'invalid' | 'rate_limited' | 'unavailable' | 'send_failed' | 'bad_request';

export interface ContactDeps {
  /** null: envío no configurado (responde 503) */
  mailer: Mailer | null;
  limiter: RateLimiter;
  clientIp: string;
  log?: (...args: unknown[]) => void;
}

const STATUS: Record<ContactError, number> = {
  bad_request: 400,
  invalid: 400,
  rate_limited: 429,
  unavailable: 503,
  send_failed: 502,
};

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const type = request.headers.get('content-type') ?? '';
  try {
    if (type.includes('application/json')) {
      const body = await request.json();
      return body && typeof body === 'object' && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
    }
    if (type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data')) {
      return Object.fromEntries(await request.formData());
    }
  } catch {
    return null;
  }
  return null;
}

export async function handleContact(request: Request, deps: ContactDeps): Promise<Response> {
  const log = deps.log ?? console.error;
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const body = await readBody(request);
  const lang: Lang = isLang(body?.lang) ? body.lang : DEFAULT_LANG;

  const ok = () =>
    wantsJson ? Response.json({ ok: true }) : redirect(routes.contactSent(lang));
  const fail = (error: ContactError, fields?: ContactField[]) =>
    wantsJson
      ? Response.json({ ok: false, error, ...(fields ? { fields } : {}) }, { status: STATUS[error] })
      : redirect(`${routes.contactError(lang)}?reason=${error}`);

  if (!body) return fail('bad_request');
  if (typeof body.website === 'string' && body.website.trim() !== '') return ok();
  const result = validateContact(body);
  if (!result.ok) return fail('invalid', result.fields);
  // Solo cuentan los mensajes válidos (los que gastarían un envío): equivocarse en un campo no bloquea.
  if (!deps.limiter.allow(deps.clientIp)) return fail('rate_limited');
  if (!deps.mailer) {
    log('[contact] envío no configurado: faltan RESEND_API_KEY y/o CONTACT_TO');
    return fail('unavailable');
  }

  try {
    await deps.mailer.send(buildContactEmail(result.data));
  } catch (err) {
    // Sin datos del mensaje en los logs: solo el error del proveedor.
    log('[contact] fallo al enviar', err instanceof Error ? err.message : err);
    return fail('send_failed');
  }
  return ok();
}

const redirect = (location: string) => new Response(null, { status: 303, headers: { Location: location } });
