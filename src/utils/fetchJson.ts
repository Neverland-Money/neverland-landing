/**
 * How long an answer may take, in milliseconds. That is far less than the time
 * between two refreshes, so a late answer never replaces a newer one.
 */
const PATIENCE = 30_000;

/**
 * Fetches public JSON without cookies, and rejects when the answer is an error
 * or comes too late.
 */
export async function fetchJson(
  url: string,
  init?: Omit<RequestInit, 'credentials' | 'signal'>,
) {
  const signal = AbortSignal.timeout(PATIENCE);
  const response = await fetch(url, { ...init, credentials: 'omit', signal });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}
