import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Testes da área `projects` (T3.2). Rodar: pnpm --filter web exec vitest run --config app/routes/projects/vitest.config.ts
// (o vitest.config.ts do app inclui só test/**; pedido ao shell para incluir app/routes/**/__tests__).
export default defineConfig({
  root: fileURLToPath(new URL('../../..', import.meta.url)),
  test: { environment: 'jsdom', include: ['app/routes/projects/__tests__/**/*.test.{ts,tsx}'] },
});
