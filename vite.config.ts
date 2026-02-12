import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import electron from 'vite-plugin-electron/simple';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    electron({
      main: {
        // Entry file for Electron's main process
        entry: 'electron/main.ts',
        vite: {
          build: {
            rollupOptions: {
              // ESTO ES CLAVE: Evita que Vite intente "meter" Prisma en el bundle
              external: ['@prisma/client', '.prisma/client', 'better-sqlite3'],
            },
          },
        },
      },
      preload: {
        // Entry file for preload script
        input: 'electron/preload.ts',
      },
      renderer: {},
    }),
  ],
  base: './', // Required for Electron packaging
});