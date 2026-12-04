/**
 * Límite de envíos por IP en memoria. En Vercel cada instancia de la función tiene su propia memoria,
 * así que es un freno "de mejor esfuerzo" contra abusos simples, no una garantía. Si hiciera falta algo
 * estricto: un almacén compartido (p. ej. Upstash Redis / Vercel KV).
 */
export interface RateLimiter {
  /** true si la petición entra en el límite (y la cuenta) */
  allow(key: string): boolean;
}

export function createRateLimiter(opts: { limit: number; windowMs: number; now?: () => number }): RateLimiter {
  const now = opts.now ?? Date.now;
  const hits = new Map<string, number[]>();
  return {
    allow(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((ts) => t - ts < opts.windowMs);
      if (recent.length >= opts.limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(t);
      hits.set(key, recent);
      // limpieza oportunista para que el mapa no crezca sin fin
      if (hits.size > 5000) for (const [k, v] of hits) if (v.every((ts) => t - ts >= opts.windowMs)) hits.delete(k);
      return true;
    },
  };
}
