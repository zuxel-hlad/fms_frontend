import path from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    dir: 'tests',
    environment: 'jsdom',
    // Testing Library needs global afterEach to clean up the DOM between tests.
    globals: true,
    setupFiles: ['@testing-library/jest-dom/vitest'],
  },
});
