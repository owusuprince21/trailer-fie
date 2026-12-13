import 'server-only';

/**
 * Server-side TMDB client. Never import from client components.
 * Auth: prefers a v4 Bearer token (TMDB_BEARER / TMDB_V4_BEARER), falls back to the v3 api key (TMDB_API_KEY).
 */
const TMDB_BASE = 'https://api.themoviedb.org/3';

export class TmdbError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = 'TmdbError';
  }
}

function getAuth() {
  const bearer = process.env.TMDB_BEARER || process.env.TMDB_V4_BEARER;
  const apiKey = process.env.TMDB_API_KEY || process.env.TMDB_V3_KEY;
  if (!bearer && !apiKey) {
    throw new TmdbError('Missing TMDB credentials (set TMDB_BEARER or TMDB_API_KEY)', 500);
  }
  return { bearer, apiKey };
}

export type TmdbFetchOptions = {
  /** Seconds to cache upstream; 0 disables caching. */
  revalidate?: number;
};

export async function tmdbFetch<T = unknown>(
  path: string,
  params: Record<string, string | undefined> | URLSearchParams = {},
  { revalidate = 3600 }: TmdbFetchOptions = {}
): Promise<T> {
  const { bearer, apiKey } = getAuth();
  const qs = new URLSearchParams();
  const entries = params instanceof URLSearchParams ? [...params.entries()] : Object.entries(params);
  for (const [k, v] of entries) {
    if (v !== undefined && k !== 'api_key') qs.set(k, v);
  }
  if (!bearer && apiKey) qs.set('api_key', apiKey);

  const query = qs.toString();
  const res = await fetch(`${TMDB_BASE}${path}${query ? `?${query}` : ''}`, {
    headers: {
      Accept: 'application/json',
      ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
    },
    ...(revalidate > 0 ? { next: { revalidate } } : { cache: 'no-store' as const }),
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      message = (await res.json())?.status_message || message;
    } catch {
      /* ignore */
    }
    throw new TmdbError(message, res.status);
  }
  return res.json() as Promise<T>;
}
