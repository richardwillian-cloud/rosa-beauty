import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  test: { fileParallelism: false, include: ['tests/**/*.test.ts'], testTimeout: 60000, hookTimeout: 120000 },
});
