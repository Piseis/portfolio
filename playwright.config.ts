import { defineConfig, devices } from '@playwright/test';

/** Puerto del servidor de los tests (E2E_PORT para correr dos copias del repo a la vez). */
const PORT = Number(process.env.E2E_PORT ?? 4331);

// `astro preview` no funciona con el adaptador de Vercel: los tests corren contra `astro dev`, donde
// /api/contact se ejecuta de verdad y, sin RESEND_API_KEY, simula el envío (lo muestra en la consola).
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `pnpm astro dev --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    // Servidor nuevo en cada ejecución: el límite de envíos vive en su memoria.
    reuseExistingServer: false,
    timeout: 120_000,
    env: { RESEND_API_KEY: '', CONTACT_TO: '' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
