import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://127.0.0.1:3100',
    // Phone-sized viewport without full mobile emulation (taps land as clicks,
    // which is fine for these tests). CI uses the standard chromium download.
    viewport: { width: 412, height: 732 },
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
  },
  webServer: {
    command: 'pnpm start --port 3100',
    url: 'http://127.0.0.1:3100',
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      PARTNER_AUTH_SECRET: 'e2e-test-secret-not-for-production',
      DATABASE_URL: 'postgresql://bruh:change-me@localhost:5432/bruh',
    },
  },
});
