import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { reverieLocalLibraryPlugin } from './vite-plugin-reverie-library';

export default defineConfig({
  plugins: [react(), tailwindcss(), reverieLocalLibraryPlugin()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          motion: ['framer-motion', 'gsap'],
        },
      },
    },
  },
});
