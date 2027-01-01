import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the build also works under a sub-path such as GitHub Pages.
  base: './',
  plugins: [react()],
  test: {
    coverage: { include: ['src/core/**'], thresholds: { 100: true } },
  },
});
