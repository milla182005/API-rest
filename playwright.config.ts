import { defineConfig } from '@playwright/test';

// Troisième niveau de tests : un vrai navigateur sur le site construit. Voir e2e/site.ts.
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'e2e/resultats',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    // Le Chrome déjà installé. Sans Chrome : E2E_NAVIGATEUR=msedge
    channel: process.env.E2E_NAVIGATEUR ?? 'chrome',
    locale: 'fr-FR',
    viewport: { width: 1280, height: 800 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
