import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// A function, because Vitest writes each project's name into its own instances.
const browser = () => ({
  enabled: true,
  headless: true,
  provider: playwright(),
  instances: [{ browser: 'chromium' as const }],
});

export default defineConfig({
  test: {
    projects: [
      {
        // Every story, run as a test.
        plugins: [
          storybookTest({
            configDir: path.join(import.meta.dirname, '.storybook'),
          }),
        ],
        test: { name: 'storybook', browser: browser() },
      },
      {
        // Every *.test.ts and *.test.tsx file in src.
        resolve: { tsconfigPaths: true },
        // tsconfig keeps JSX for Next.js to compile, so it has to be compiled here.
        oxc: { jsx: { runtime: 'automatic' } },
        // Found only while tests run otherwise, and the reload fails the first run.
        optimizeDeps: {
          include: [
            '@vercel/analytics',
            'lenis',
            'motion/react',
            'react-intersection-observer',
            'react/jsx-dev-runtime',
          ],
        },
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          // Testing Library only unmounts between tests when it finds afterEach.
          globals: true,
          browser: browser(),
        },
      },
    ],
  },
});
