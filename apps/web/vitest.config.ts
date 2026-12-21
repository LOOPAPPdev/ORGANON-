import { defineConfig } from 'vitest/config';

// Unit tests run without the Cloudflare/React Router plugins (pure modules + jsdom render).
export default defineConfig({
  test: { environment: 'jsdom', include: ['test/**/*.test.{ts,tsx}', 'app/**/__tests__/**/*.test.{ts,tsx}', 'app/**/_tests/**/*.test.{ts,tsx}'] },
});
