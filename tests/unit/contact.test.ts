import { describe, expect, it, vi } from 'vitest';
import { buildContactEmail } from '../../src/lib/contact/email';
import { handleContact, type ContactDeps } from '../../src/lib/contact/handler';
import { createConsoleMailer, MailerError, type Mailer } from '../../src/lib/contact/mailer';
import { createRateLimiter } from '../../src/lib/contact/rate-limit';
import { validateContact } from '../../src/lib/contact/schema';

const VALID = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Hola, me interesa tu perfil.', lang: 'es' as const };

const fakeMailer = () => {
  const sent: unknown[] = [];
  const mailer: Mailer = { send: async (e) => void sent.push(e) };
  return { mailer, sent };
};

const deps = (over: Partial<ContactDeps> = {}): ContactDeps => ({
  mailer: fakeMailer().mailer,
  limiter: createRateLimiter({ limit: 100, windowMs: 1000 }),
  clientIp: '1.2.3.4',
  log: () => {},
  ...over,
});

const jsonReq = (body: unknown) =>
  new Request('https://example.com/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });

const formReq = (body: Record<string, string>) =>
  new Request('https://example.com/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });

describe('validateContact', () => {
  it('acepta un mensaje válido y recorta espacios', () => {
    const r = validateContact({ ...VALID, name: '  Ada  ' });
    expect(r).toEqual({ ok: true, data: { ...VALID, name: 'Ada' } });
  });

  it('marca los campos inválidos', () => {
    const r = validateContact({ name: '', email: 'no-es-email', message: 'corto' });
    expect(r).toEqual({ ok: false, fields: expect.arrayContaining(['name', 'email', 'message']) });
  });

  it('rechaza textos demasiado largos', () => {
    expect(validateContact({ ...VALID, message: 'x'.repeat(5001) }).ok).toBe(false);
    expect(validateContact({ ...VALID, name: 'x'.repeat(101) }).ok).toBe(false);
  });

  it('usa español si el idioma no es válido', () => {
    const r = validateContact({ ...VALID, lang: 'fr' });
    expect(r.ok && r.data.lang).toBe('es');
  });
});

describe('buildContactEmail', () => {
  it('responde a quien escribe y escapa el HTML', () => {
    const e = buildContactEmail({ ...VALID, message: '<script>alert(1)</script>' }, new Date('2026-12-03T10:00:00Z'));
    expect(e.replyTo).toBe('ada@example.com');
    expect(e.html).not.toContain('<script>');
    expect(e.html).toContain('&lt;script&gt;');
    expect(e.text).toContain('<script>alert(1)</script>');
    expect(e.text).toContain('2026-12-03T10:00:00.000Z');
  });

  it('no permite saltos de línea en el asunto (inyección de cabeceras)', () => {
    const e = buildContactEmail({ ...VALID, name: 'Ada\r\nBcc: spam@example.com' });
    expect(e.subject).not.toMatch(/[\r\n]/);
  });
});

describe('createRateLimiter', () => {
  it('limita por clave dentro de la ventana y libera al pasar', () => {
    let now = 0;
    const rl = createRateLimiter({ limit: 2, windowMs: 1000, now: () => now });
    expect(rl.allow('a')).toBe(true);
    expect(rl.allow('a')).toBe(true);
    expect(rl.allow('a')).toBe(false);
    expect(rl.allow('b')).toBe(true);
    now = 1001;
    expect(rl.allow('a')).toBe(true);
  });
});

describe('handleContact', () => {
  it('envía y responde JSON ok', async () => {
    const { mailer, sent } = fakeMailer();
    const res = await handleContact(jsonReq(VALID), deps({ mailer }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sent).toHaveLength(1);
  });

  it('sin JS (formulario) redirige a la página de enviado en su idioma', async () => {
    const res = await handleContact(formReq({ ...VALID, lang: 'en' }), deps());
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/en/contact/sent/');
  });

  it('sin JS, un error redirige a la página de error con el motivo', async () => {
    const res = await handleContact(formReq({ ...VALID, email: 'mal' }), deps());
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/contacto/error/?reason=invalid');
  });

  it('devuelve 400 con los campos inválidos', async () => {
    const res = await handleContact(jsonReq({ ...VALID, email: 'mal' }), deps());
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid', fields: ['email'] });
  });

  it('honeypot relleno: responde ok pero no envía', async () => {
    const { mailer, sent } = fakeMailer();
    const res = await handleContact(jsonReq({ ...VALID, website: 'http://spam' }), deps({ mailer }));
    expect(await res.json()).toEqual({ ok: true });
    expect(sent).toHaveLength(0);
  });

  it('limita los envíos por IP (429)', async () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
    await handleContact(jsonReq(VALID), deps({ limiter }));
    const res = await handleContact(jsonReq(VALID), deps({ limiter }));
    expect(res.status).toBe(429);
  });

  it('sin envío configurado responde 503', async () => {
    const res = await handleContact(jsonReq(VALID), deps({ mailer: null }));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe('unavailable');
  });

  it('si el proveedor falla responde 502 y no registra el contenido del mensaje', async () => {
    const log = vi.fn();
    const mailer: Mailer = { send: async () => Promise.reject(new MailerError('validation_error: bad from', 422)) };
    const res = await handleContact(jsonReq(VALID), deps({ mailer, log }));
    expect(res.status).toBe(502);
    expect(JSON.stringify(log.mock.calls)).not.toContain(VALID.message);
  });

  it('cuerpo ilegible o tipo no soportado: 400', async () => {
    const bad = new Request('https://example.com/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: '{no json',
    });
    expect((await handleContact(bad, deps())).status).toBe(400);
    const txt = new Request('https://example.com/api/contact', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' });
    expect((await handleContact(txt, deps())).status).toBe(303);
  });
});

describe('createConsoleMailer', () => {
  it('muestra el correo en lugar de enviarlo', async () => {
    const log = vi.fn();
    await createConsoleMailer(log).send(buildContactEmail(VALID));
    expect(log.mock.calls[0]![0]).toContain('simulado');
  });
});

describe('handleContact y el límite', () => {
  it('los mensajes inválidos no consumen el límite', async () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000 });
    for (let i = 0; i < 3; i++) await handleContact(jsonReq({ ...VALID, email: 'mal' }), deps({ limiter }));
    expect((await handleContact(jsonReq(VALID), deps({ limiter }))).status).toBe(200);
  });
});
