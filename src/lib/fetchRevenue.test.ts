import { afterEach, expect, it, vi } from 'vitest';

import { fetchRevenue } from './liveRevenue';

// A proxy on the site's own domain, with a parameter of its own
vi.hoisted(() =>
  Object.assign(globalThis, {
    process: {
      env: {
        NEXT_PUBLIC_REVENUE_ENDPOINT:
          '/api/snapshot?market=main&epochTimestamp=1',
      },
    },
  }),
);

afterEach(() => vi.restoreAllMocks());

it('asks an endpoint on the same domain for the current epoch', async () => {
  const fetch = vi
    .spyOn(window, 'fetch')
    .mockImplementation(async () => Response.json({}));
  await expect(fetchRevenue()).rejects.toThrow('incomplete');

  const urls = fetch.mock.calls.map(([url]) => new URL(String(url)));
  const [url] = urls.filter(({ pathname }) => pathname === '/api/snapshot');
  expect(url.origin).toBe(window.location.origin);
  expect(url.searchParams.get('market')).toBe('main');
  expect(url.searchParams.getAll('epochTimestamp')).toHaveLength(1);
  expect(Number(url.searchParams.get('epochTimestamp'))).toBeGreaterThan(1);
});
