// Harness e2e do ORGANON (T1.9 · T4.1 · T4.2).
// Rodar (da raiz): pnpm exec playwright test -c tests/e2e/playwright.config.ts --trace off
//
// Servidor:
//   - padrão: `pnpm --filter web preview` (o script do app já faz `react-router build && vite preview`).
//     Com React Router 7 + @cloudflare/vite-plugin, `vite preview` roda o Worker no workerd
//     (equivalente ao `wrangler dev` do build). Porta: E2E_PORT (4173).
//   - E2E_WEB_CMD sobrescreve o comando (ex.: "pnpm --filter web exec wrangler dev --port 4173").
//   - E2E_BASE_URL aponta para um servidor já de pé (o harness não sobe nada).
//   - E2E_AUTH=required: exige que rotas protegidas sem sessão redirecionem para /login
//     (use quando o login por senha estiver configurado; em development o gate usa dev-bypass).
// Chromium: usa o do ambiente; E2E_CHROMIUM_PATH força um executável
//   (no container do Claude: /opt/pw-browsers/chromium, aplicado automaticamente se existir).
// Saídas (test-results) vão para o tmp do sistema, nunca para o repositório.
import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { VIEWPORTS } from './routes';

// Caminhos relativos são resolvidos a partir deste arquivo pelo Playwright (funciona em CJS e ESM).
const port = Number(process.env.E2E_PORT ?? 4173);
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;
const webCmd =
  process.env.E2E_WEB_CMD ??
  `pnpm --filter web preview --port ${port} --strictPort --host 127.0.0.1`;

const localChromium = '/opt/pw-browsers/chromium';
const executablePath =
  process.env.E2E_CHROMIUM_PATH ?? (!process.env.CI && existsSync(localChromium) ? localChromium : undefined);

export default defineConfig({
  testDir: './specs',
  outputDir: process.env.E2E_OUTPUT_DIR ?? join(tmpdir(), 'organon-e2e-results'),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  timeout: 30_000,
  use: {
    baseURL,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: VIEWPORTS.map((v) => ({
    name: v.name,
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: v.width, height: v.height },
      isMobile: v.mobile,
      hasTouch: v.mobile,
      deviceScaleFactor: v.mobile ? 3 : 1,
    },
  })),
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: webCmd,
        cwd: '../..',
        url: `${baseURL}/health`,
        // Nunca reaproveitar: um preview antigo serve build velho.
        reuseExistingServer: false,
        timeout: 240_000,
        stdout: 'pipe',
        stderr: 'pipe',
      },
});
