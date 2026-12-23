import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { serverStub } from './scripts/server-stub';

export default defineConfig({
  plugins: [serverStub(), react(), tailwindcss()],
  // One React and one router for the showroom, @organon/ui and the real screens of apps/web.
  resolve: { dedupe: ['react', 'react-dom', 'react-router', 'motion', 'lucide-react'] },
  build: { chunkSizeWarningLimit: 4000 },
});
