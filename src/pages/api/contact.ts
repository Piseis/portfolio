/** POST /api/contact — se ejecuta en servidor (función de Vercel). La lógica está en src/lib/contact/. */
import type { APIRoute } from 'astro';
import { CONTACT_FROM, CONTACT_TO, RESEND_API_KEY } from 'astro:env/server';
import { handleContact } from '../../lib/contact/handler';
import { createConsoleMailer, createResendMailer, type Mailer } from '../../lib/contact/mailer';
import { createRateLimiter } from '../../lib/contact/rate-limit';

export const prerender = false;

// 3 mensajes cada 10 minutos por IP (por instancia de la función).
const limiter = createRateLimiter({ limit: 3, windowMs: 10 * 60 * 1000 });

function pickMailer(): Mailer | null {
  if (RESEND_API_KEY && CONTACT_TO) {
    return createResendMailer({ apiKey: RESEND_API_KEY, to: CONTACT_TO, from: CONTACT_FROM ?? 'Portfolio <onboarding@resend.dev>' });
  }
  return import.meta.env.DEV ? createConsoleMailer() : null;
}

export const POST: APIRoute = ({ request, clientAddress }) =>
  handleContact(request, { mailer: pickMailer(), limiter, clientIp: clientAddress ?? 'unknown' });
