import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test-setup.ts'],
    // An accessibility test renders a whole page and then walks it with axe. That is comfortably
    // under a second on an idle machine, but the suite runs its files in parallel, and on a busy
    // laptop a single run can cross Vitest's 5-second default and fail a test that is perfectly
    // correct. These ceilings are generous on purpose: a slow machine should make the suite slower,
    // never red.
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
