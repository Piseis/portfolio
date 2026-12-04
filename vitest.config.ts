/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig resuelve los módulos de Astro (astro/zod…) igual que en el build.
export default getViteConfig({
  test: { include: ['tests/unit/**/*.test.ts'] },
});
