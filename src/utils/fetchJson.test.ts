import { afterEach, expect, it, vi } from 'vitest';

import { fetchJson } from './fetchJson';

afterEach(() => {
  vi.restoreAllMocks();
});

it('returns the parsed answer', async () => {
  const fetch = vi
    .spyOn(window, 'fetch')
    .mockResolvedValue(Response.json({ tvl: 1 }));

  await expect(fetchJson('/stats', { method: 'POST' })).resolves.toEqual({
    tvl: 1,
  });
  expect(fetch.mock.calls[0][1]?.method).toBe('POST');
});

it('sends no cookies, not even to its own origin', async () => {
  const fetch = vi
    .spyOn(window, 'fetch')
    .mockResolvedValue(Response.json({ tvl: 1 }));

  await fetchJson('/stats');
  expect(fetch.mock.calls[0][1]?.credentials).toBe('omit');
});

it('rejects an error, even one sent as JSON', async () => {
  vi.spyOn(window, 'fetch').mockResolvedValue(
    Response.json({ error: 'rate_limited' }, { status: 429 }),
  );

  await expect(fetchJson('/stats')).rejects.toThrow('429');
});

it('gives up on a server that never answers', async () => {
  const patience = new AbortController();
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(patience.signal);
  vi.spyOn(window, 'fetch').mockImplementation(
    (_url, init) =>
      new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(init.signal?.reason),
        );
      }),
  );

  const answer = fetchJson('/stats');
  patience.abort(new Error('Too late'));
  await expect(answer).rejects.toThrow('Too late');
});
