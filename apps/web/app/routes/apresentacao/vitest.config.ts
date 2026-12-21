import { defineConfig } from 'vitest/config';

// Testes da área `apresentacao`. Rodar de apps/web: `pnpm vitest run --config app/routes/apresentacao/vitest.config.ts`.
// (O vitest.config.ts do shell só inclui test/**; pedido ao coordenador para incluir app/**/__tests__/**.)
export default defineConfig({
  test: { environment: 'jsdom', root: __dirname, include: ['__tests__/**/*.test.{ts,tsx}'] },
});
