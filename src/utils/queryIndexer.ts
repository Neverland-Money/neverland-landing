import { fetchJson } from './fetchJson';

const ENVIO_GRAPHQL_URL =
  process.env.NEXT_PUBLIC_ENVIO_GRAPHQL_URL ||
  'https://index.neverland.money/v1/graphql';

/** Asks the indexer. Rejects when it answers with an error or too late. */
export async function queryIndexer(query: string) {
  const json = await fetchJson(ENVIO_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-hasura-role': 'public',
    },
    body: JSON.stringify({ query }),
  });

  if (json.errors) {
    throw new Error(JSON.stringify(json.errors));
  }
  return json.data;
}
