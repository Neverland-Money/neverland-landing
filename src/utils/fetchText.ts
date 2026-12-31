/** Fetches a file's text, and rejects when the server answers with an error. */
export async function fetchText(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.text();
}
