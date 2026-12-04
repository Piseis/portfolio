/** Validación del formulario de contacto (la misma en el endpoint y en los tests). */
import { z } from 'astro/zod';
import { DEFAULT_LANG, LANGS } from '../../i18n/config';

export const LIMITS = { name: 100, email: 254, messageMin: 10, messageMax: 5000 } as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(LIMITS.name),
  email: z.string().trim().max(LIMITS.email).pipe(z.email()),
  message: z.string().trim().min(LIMITS.messageMin).max(LIMITS.messageMax),
  lang: z.enum(LANGS).catch(DEFAULT_LANG),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = 'name' | 'email' | 'message';

export type ValidationResult = { ok: true; data: ContactInput } | { ok: false; fields: ContactField[] };

export function validateContact(raw: Record<string, unknown>): ValidationResult {
  const parsed = contactSchema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };
  const fields = new Set<ContactField>();
  for (const issue of parsed.error.issues) {
    const f = issue.path[0];
    if (f === 'name' || f === 'email' || f === 'message') fields.add(f);
  }
  return { ok: false, fields: [...fields] };
}
