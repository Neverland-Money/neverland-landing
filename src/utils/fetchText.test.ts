import { afterEach, expect, it, vi } from 'vitest';

import { fetchText } from './fetchText';

afterEach(() => {
  vi.restoreAllMocks();
});

it('returns the text of a file', async () => {
  vi.spyOn(window, 'fetch').mockResolvedValue(new Response('<svg />'));

  await expect(fetchText('/logo.svg')).resolves.toBe('<svg />');
});

it('rejects an error page', async () => {
  vi.spyOn(window, 'fetch').mockResolvedValue(
    new Response('<h1>Not found</h1>', { status: 404 }),
  );

  await expect(fetchText('/logo.svg')).rejects.toThrow('404');
});
