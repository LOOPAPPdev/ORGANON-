import { cloudflare } from '@cloudflare/vite-plugin';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    cloudflare({
      viteEnvironment: { name: 'ssr' },
      persistState: process.env.E2E_STATE_DIR ? { path: process.env.E2E_STATE_DIR } : true,
    }),
    tailwindcss(),
    reactRouter(),
  ],
  // React Router's default client entry lives in node_modules; pre-bundle so the first visit hydrates.
  optimizeDeps: {
    include: ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client', 'react-router', 'react-router/dom'],
  },
});
