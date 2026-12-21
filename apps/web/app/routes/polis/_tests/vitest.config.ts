import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Testes da área POLIS. Rodar de apps/web: `pnpm exec vitest run --config app/routes/polis/_tests/vitest.config.ts`.
// Pedido ao shell: incluir `app/routes/**/_tests/**/*.test.{ts,tsx}` no vitest.config.ts do app para entrarem no `pnpm test`.
export default defineConfig({
  test: {
    root: fileURLToPath(new URL('../../../..', import.meta.url)),
    environment: 'jsdom',
    include: ['app/routes/polis/_tests/**/*.test.{ts,tsx}'],
  },
});
