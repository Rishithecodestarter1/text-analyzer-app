import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 45000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    channel: process.env.CI ? undefined : 'chrome',
    viewport: { width: 1280, height: 800 },
  },
  webServer: [
    {
      command: 'node ../backend/tests/e2eServer.js',
      url: 'http://localhost:5000/api/health',
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command: 'npx vite --port 5173',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
