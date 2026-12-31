import { expect, it, vi } from 'vitest';

import { getDevelopmentStats, SAMPLE_STATS } from './sampleStats';

// A test browser has no process, which Next.js replaces while it builds.
vi.hoisted(() => Object.assign(globalThis, { process: { env: {} } }));

it('shows made-up figures in development', () => {
  expect(getDevelopmentStats('development')).toBe(SAMPLE_STATS);
});

it.each(['production', 'test'] as const)('never shows them in %s', (mode) => {
  expect(getDevelopmentStats(mode)).toBeNull();
});

it.each(['NEXT_PUBLIC_TVL_ENDPOINT', 'NEXT_PUBLIC_ENVIO_GRAPHQL_URL'])(
  'makes way for live figures once %s is set',
  (name) => {
    process.env[name] = 'https://example.com';
    expect(getDevelopmentStats('development')).toBeNull();
    delete process.env[name];
  },
);
