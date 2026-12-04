/** Quién envía el correo. El endpoint elige uno según las variables de entorno. */
import { Resend } from 'resend';
import type { OutgoingEmail } from './email';

export interface Mailer {
  /** lanza un error si no se pudo enviar */
  send(email: OutgoingEmail): Promise<void>;
}

export class MailerError extends Error {
  constructor(
    message: string,
    readonly status: number | null = null,
  ) {
    super(message);
    this.name = 'MailerError';
  }
}

export function createResendMailer(opts: { apiKey: string; from: string; to: string }): Mailer {
  const resend = new Resend(opts.apiKey);
  return {
    async send(email) {
      const { error } = await resend.emails.send({
        from: opts.from,
        to: opts.to,
        subject: email.subject,
        text: email.text,
        html: email.html,
        replyTo: email.replyTo,
      });
      if (error) throw new MailerError(`${error.name}: ${error.message}`, error.statusCode);
    },
  };
}

/** Solo para desarrollo local sin RESEND_API_KEY: muestra el correo en la consola en vez de enviarlo. */
export function createConsoleMailer(log: (...args: unknown[]) => void = console.info): Mailer {
  return {
    async send(email) {
      log(`[contact] (simulado, sin RESEND_API_KEY) ${email.subject}\nReply-To: ${email.replyTo}\n\n${email.text}`);
    },
  };
}
