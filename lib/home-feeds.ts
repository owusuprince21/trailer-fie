import type { QueryKey, UseQueryOptions } from '@tanstack/react-query';
import { q } from '@/lib/queries';

/**
 * Home page feeds. Every tab is a genuinely different TMDB query so categories don't repeat
 * each other. Streaming/rent/free filters need `watch_region`, otherwise TMDB ignores them.
 */
const REGION = 'US';
const watch = (type: 'flatrate' | 'rent' | 'free') => ({
  watch_region: REGION,
  with_watch_monetization_types: type,
});

export const todayISO = () => new Date().toISOString().slice(0, 10);

// TMDB list payloads are consumed untyped by the cards
type Json = any;

export type Feed = {
  query: UseQueryOptions<Json, Error, Json, QueryKey>;
  /** App route segment used by the card links */
  media: 'movie' | 'tvs';
};

/** Normalise the differently-keyed query options to one shape so they can share a carousel. */
const feed = (query: unknown, media: Feed['media']): Feed => ({
  query: query as Feed['query'],
  media,
});

export function homeFeeds(today = todayISO()) {
  return {
    trending: (window: 'day' | 'week'): Feed => feed(q.trending('movie', window), 'movie'),

    // "Latest": newest first
    latest: {
      theater: feed(q.list('movie', 'now_playing', 2), 'movie'),
      upcoming: feed(q.list('movie', 'upcoming', 2), 'movie'),
      streaming: feed(
        q.discover('movie', {
          ...watch('flatrate'),
          sort_by: 'primary_release_date.desc',
          'primary_release_date.lte': today,
          'vote_count.gte': 10,
        }, 2),
        'movie'
      ),
      tv: feed(q.list('tv', 'airing_today'), 'tvs'),
    } satisfies Record<string, Feed>,

    // "Popular": most popular per platform
    popular: {
      streaming: feed(q.discover('movie', { ...watch('flatrate'), sort_by: 'popularity.desc' }, 2), 'movie'),
      rent: feed(q.discover('movie', { ...watch('rent'), sort_by: 'popularity.desc' }, 2), 'movie'),
      tv: feed(q.list('tv', 'popular'), 'tvs'),
      topRated: feed(q.list('movie', 'top_rated'), 'movie'),
    } satisfies Record<string, Feed>,

    // "Free to watch": best rated free titles
    free: {
      movies: feed(
        q.discover('movie', { ...watch('free'), sort_by: 'vote_average.desc', 'vote_count.gte': 300 }),
        'movie'
      ),
      tv: feed(
        q.discover('tv', { ...watch('free'), sort_by: 'vote_average.desc', 'vote_count.gte': 200 }),
        'tvs'
      ),
    } satisfies Record<string, Feed>,
  };
}
