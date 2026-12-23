// Showroom checks (docs/design-system/showroom): every story renders, its play function passes, no axe violation.
// Run from the root: pnpm showroom:test   (build first: pnpm --filter @organon/showroom build)
//   SHOWROOM_ONLY=<text>   only stories whose id contains the text
import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const port = 6007; // same as the `preview` script of apps/showroom
const local = '/opt/pw-browsers/chromium';
const executablePath = process.env.E2E_CHROMIUM_PATH ?? (!process.env.CI && existsSync(local) ? local : undefined);

export default defineConfig({
  testDir: '.',
  outputDir: join(tmpdir(), 'organon-showroom-results'),
  // Visual baselines depend on the machine fonts, so they stay local (see MAINTENANCE.md).
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['dot'], ['github']] : 'line',
  timeout: 45_000,
  use: { ...devices['Desktop Chrome'], baseURL: `http://127.0.0.1:${port}`, viewport: { width: 1440, height: 900 }, trace: 'off', launchOptions: executablePath ? { executablePath } : {} },
  webServer: { command: `pnpm --filter @organon/showroom preview`, cwd: '../..', url: `http://127.0.0.1:${port}/index.json`, reuseExistingServer: false, timeout: 60_000 },
});
