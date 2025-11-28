import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./client/test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['server/features/billing/**/*.ts'],
      exclude: [
        'server/features/billing/**/*.test.ts',
        'server/features/billing/**/*.types.ts',
        'server/features/billing/__tests__/**',
      ],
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
      '@server': path.resolve(__dirname, './server'),
    },
  },
});
