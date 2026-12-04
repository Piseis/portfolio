/** Construye el correo que te llega cuando alguien rellena el formulario. */
import type { ContactInput } from './schema';

export interface OutgoingEmail {
  subject: string;
  text: string;
  html: string;
  /** al responder, contestas directamente a quien escribió */
  replyTo: string;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Sin saltos de línea ni caracteres de control: el nombre va en la cabecera Subject. */
const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();

export function buildContactEmail(input: ContactInput, sentAt: Date = new Date()): OutgoingEmail {
  const name = oneLine(input.name);
  const when = sentAt.toISOString();
  const text = [
    `Nombre: ${name}`,
    `Email: ${input.email}`,
    `Idioma de la web: ${input.lang}`,
    `Fecha: ${when}`,
    '',
    input.message,
  ].join('\n');
  const html = `<p><strong>Nombre:</strong> ${escapeHtml(name)}<br>
<strong>Email:</strong> ${escapeHtml(input.email)}<br>
<strong>Idioma de la web:</strong> ${input.lang}<br>
<strong>Fecha:</strong> ${when}</p>
<p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>`;
  return { subject: `Portfolio: mensaje de ${name}`, text, html, replyTo: input.email };
}
