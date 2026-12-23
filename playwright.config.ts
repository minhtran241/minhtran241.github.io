import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:3111';

/** Runs against the production build, so run `bun run build` first. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: url, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'iphone', use: devices['iPhone 15'] },
  ],
  webServer: { command: 'bun run start -p 3111', url },
});
