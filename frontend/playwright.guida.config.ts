// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defineConfig, devices } from '@playwright/test';

/**
 * Screenshot della guida utente (docs/utenti/guida.md), non un test.
 *
 * Gira sullo stesso stack reale degli e2e (backend, Keycloak locale su 8081,
 * discovery-mock) e scrive le immagini in docs/img/guida/. Si rilancia quando
 * l'interfaccia cambia, poi `npm run docs:sync`:
 *
 *   GEMODO_FRONTEND_BASE_URL=http://localhost:4201 \
 *   GUIDA_DISCOVERY_URL=http://127.0.0.1:9100/discovery \
 *   npm run docs:screenshot
 *
 * Come gli e2e, usa un database pulito: crea un contesto e due modelli.
 */
export default defineConfig({
  testDir: './guida-screenshot',
  globalSetup: './e2e/support/global-setup.ts',
  globalTeardown: './e2e/support/global-teardown.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 300_000,
  expect: { timeout: 15_000 },
  reporter: 'list',
  use: {
    baseURL: process.env['GEMODO_FRONTEND_BASE_URL'] ?? 'http://localhost:4200',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
});
