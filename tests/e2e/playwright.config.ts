// Harness e2e do ORGANON (T1.9 · T4.1 · T4.2).
// Rodar (da raiz): pnpm exec playwright test -c tests/e2e/playwright.config.ts --trace off
//
// Servidor:
//   - padrão: cria apps/web/.dev.vars FICTÍCIO se faltar (tests/e2e/local-env.ts), migra e semeia o
//     D1 local (db:seed + db:seed:e2e; E2E_DB_RESET=1 recria do zero) e roda
//     `pnpm --filter web preview` (o script já faz `react-router build && vite preview`).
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
import { ensureDevVars, flowableDevVars, DB_CMD, SEED } from './local-env';

// Caminhos relativos são resolvidos a partir deste arquivo pelo Playwright (funciona em CJS e ESM).
const port = Number(process.env.E2E_PORT ?? 4173);
const baseURL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${port}`;
const ownsServer = !process.env.E2E_BASE_URL;
// Servidor próprio: .dev.vars fictício (criado se faltar) + seed antes do preview.
if (ownsServer) {
  flowableDevVars();
  const vars = ensureDevVars();
  if (vars.ABAP_ACCESS_PASSWORD) {
    process.env.E2E_AUTH ??= 'required';
    process.env.E2E_ADMIN_PASSWORD ??= vars.ABAP_ACCESS_PASSWORD;
  }
  if (vars.E2E_GUEST_PASSWORD) process.env.E2E_USER_PASSWORD ??= vars.E2E_GUEST_PASSWORD;
}
process.env.E2E_USER_EMAIL ??= SEED.guestEmail;
process.env.E2E_OWN_PROJECT ??= SEED.ownProject;
process.env.E2E_OTHER_PROJECT ??= SEED.otherProject;
const webCmd =
  process.env.E2E_WEB_CMD ??
  `${DB_CMD} && pnpm --filter web preview --port ${port} --strictPort --host 127.0.0.1`;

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
  webServer: !ownsServer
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
