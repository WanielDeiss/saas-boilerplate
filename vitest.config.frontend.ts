import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    name: 'frontend',
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./client/test-setup.ts'],
    include: ['client/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['client/src/app/features/billing/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}', '**/*.d.ts'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './client/src'),
      '@app': path.resolve(__dirname, './client/src/app'),
      '@shared': path.resolve(__dirname, './client/src/shared'),
      '@marketing': path.resolve(__dirname, './client/src/marketing'),
    },
  },
});
