import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['skills/_generators/__tests__/**/*.test.ts'],
  },
});
