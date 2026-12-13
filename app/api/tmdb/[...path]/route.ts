import { NextRequest, NextResponse } from 'next/server';
import { TmdbError, tmdbFetch } from '@/lib/tmdb-server';

/**
 * Single allowlisted proxy to TMDB. Client paths mirror TMDB's own:
 *   /api/tmdb/movie/550/credits -> https://api.themoviedb.org/3/movie/550/credits
 * Only the routes below are reachable.
 */
type Rule = {
  pattern: RegExp;
  /** Params always applied (override the caller's). */
  fixed?: Record<string, string>;
  /** Params applied only when the caller omits them. */
  defaults?: Record<string, string>;
  /** Query params forwarded from the caller. */
  forward?: string[];
  revalidate?: number;
};

const COMMON = ['page', 'language', 'region'];
const DETAILS = 'videos,keywords,watch/providers,credits';

const RULES: Rule[] = [
  { pattern: /^trending\/(movie|tv)\/(day|week)$/, forward: COMMON },
  { pattern: /^movie\/(popular|top_rated|now_playing|upcoming)$/, forward: COMMON },
  { pattern: /^tv\/(popular|top_rated|airing_today|on_the_air)$/, forward: COMMON },
  { pattern: /^(movie|tv)\/\d+$/, fixed: { append_to_response: DETAILS }, forward: ['language'] },
  { pattern: /^(movie|tv)\/\d+\/(credits|videos)$/, forward: ['language'] },
  { pattern: /^(movie|tv)\/\d+\/recommendations$/, forward: COMMON },
  { pattern: /^(movie|tv)\/\d+\/images$/, fixed: { include_image_language: 'en,null' } },
  { pattern: /^person\/popular$/, forward: COMMON },
  { pattern: /^person\/\d+$/, fixed: { append_to_response: 'movie_credits,tv_credits' }, forward: ['language'] },
  { pattern: /^person\/\d+\/(combined_credits|external_ids)$/, forward: ['language'] },
  { pattern: /^search\/multi$/, forward: [...COMMON, 'query', 'include_adult'], revalidate: 0 },
  { pattern: /^search\/person$/, forward: [...COMMON, 'query', 'include_adult'], revalidate: 0 },
  { pattern: /^genre\/(movie|tv)\/list$/, forward: ['language'], revalidate: 86400 },
  {
    pattern: /^discover\/(movie|tv)$/,
    // watch_region is required for TMDB to honour the watch-provider/monetization filters
    defaults: { watch_region: 'US', include_adult: 'false' },
    forward: [
      ...COMMON,
      'sort_by',
      'with_genres',
      'without_genres',
      'with_original_language',
      'with_keywords',
      'with_people',
      'with_watch_monetization_types',
      'with_watch_providers',
      'watch_region',
      'with_release_type',
      'with_companies',
      'with_networks',
      'with_status',
      'with_runtime.gte',
      'with_runtime.lte',
      'primary_release_year',
      'release_date.gte',
      'release_date.lte',
      'air_date.gte',
      'air_date.lte',
      'vote_average.lte',
      'timezone',
      'first_air_date_year',
      'primary_release_date.gte',
      'primary_release_date.lte',
      'first_air_date.gte',
      'first_air_date.lte',
      'vote_average.gte',
      'vote_count.gte',
      'include_adult',
    ],
  },
];

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const joined = path.join('/');
  const rule = RULES.find((r) => r.pattern.test(joined));
  if (!rule) {
    return NextResponse.json({ error: 'Not found', status_message: 'Not found' }, { status: 404 });
  }

  const sp = req.nextUrl.searchParams;
  const query: Record<string, string> = {};
  for (const key of rule.forward ?? []) {
    const v = sp.get(key);
    if (v) query[key] = v;
  }
  // Accept ?q= as an alias for ?query= on search
  if (joined === 'search/multi') {
    query.query = (query.query ?? sp.get('q') ?? '').trim();
    if (!query.query) {
      return NextResponse.json({ page: 1, results: [], total_pages: 0, total_results: 0 });
    }
  }

  try {
    const data = await tmdbFetch(`/${joined}`, { ...rule.defaults, ...query, ...rule.fixed }, { revalidate: rule.revalidate });
    return NextResponse.json(data);
  } catch (err) {
    const status = err instanceof TmdbError ? err.status : 500;
    const message = err instanceof Error ? err.message : 'Failed to fetch data';
    console.error('[tmdb]', joined, status, message);
    return NextResponse.json({ error: message, status_message: message }, { status });
  }
}
