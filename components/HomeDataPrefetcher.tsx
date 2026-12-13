'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { q } from '@/lib/queries';
import { prefetchAward, prefetchEvent, prefetchMovie, prefetchTV } from '@/lib/prefetch';

function runWhenIdle(callback: () => void) {
  if (typeof window === 'undefined') return;
  const idle = window.requestIdleCallback as undefined | ((cb: () => void, opts?: { timeout?: number }) => number);
  if (idle) {
    idle(callback, { timeout: 2500 });
    return;
  }
  window.setTimeout(callback, 600);
}

export default function HomeDataPrefetcher() {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    runWhenIdle(() => {
      if (cancelled) return;

      ['/awards', '/events', '/people', '/movies/popular', '/tv/popular'].forEach((href) => {
        router.prefetch(href);
      });

      const warmHome = async () => {
        const [trendingDay, trendingWeek, popularMovies, popularTV, awards, events] = await Promise.all([
          queryClient.fetchQuery(q.trending('movie', 'day')),
          queryClient.fetchQuery(q.trending('movie', 'week')),
          queryClient.fetchQuery(q.list('movie', 'popular')),
          queryClient.fetchQuery(q.list('tv', 'popular')),
          queryClient.fetchQuery(q.awards()),
          queryClient.fetchQuery(q.events({ page: 0, size: 24, countryCode: 'US' })),
          queryClient.prefetchQuery(q.list('movie', 'now_playing')),
          queryClient.prefetchQuery(q.list('movie', 'upcoming')),
          queryClient.prefetchQuery(q.list('movie', 'top_rated')),
          queryClient.prefetchQuery(q.list('tv', 'airing_today')),
          queryClient.prefetchQuery(q.list('tv', 'on_the_air')),
          queryClient.prefetchQuery(q.list('tv', 'top_rated')),
          queryClient.prefetchQuery(q.discover('movie', { with_watch_monetization_types: 'flatrate' })),
          queryClient.prefetchQuery(q.discover('movie', { with_watch_monetization_types: 'rent' })),
          queryClient.prefetchQuery(q.discover('movie', { with_watch_monetization_types: 'free' })),
          queryClient.prefetchQuery(q.discover('movie', { with_watch_monetization_types: 'flatrate', sort_by: 'popularity.desc' })),
          queryClient.prefetchQuery(q.discover('movie', { with_watch_monetization_types: 'rent', sort_by: 'popularity.desc' })),
          queryClient.prefetchQuery(q.discover('movie', { with_release_type: '3', sort_by: 'popularity.desc' })),
          queryClient.prefetchQuery(q.discover('tv', { with_watch_monetization_types: 'free' })),
        ]);

        const movieIds = [
          ...(trendingDay?.results ?? []),
          ...(trendingWeek?.results ?? []),
          ...(popularMovies?.results ?? []),
        ]
          .map((item: any) => item?.id)
          .filter(Boolean)
          .slice(0, 10);

        const tvIds = (popularTV?.results ?? [])
          .map((item: any) => item?.id)
          .filter(Boolean)
          .slice(0, 6);

        await Promise.allSettled([
          ...movieIds.map((id: number) => prefetchMovie(queryClient, id)),
          ...tvIds.map((id: number) => prefetchTV(queryClient, id)),
          ...(awards?.results ?? []).slice(0, 8).map((award: any) => prefetchAward(queryClient, award.slug)),
          ...(events?.events ?? []).slice(0, 8).map((event: any) => prefetchEvent(queryClient, event.id)),
        ]);
      };

      warmHome().catch(() => {
        // Cache warmup should never block the page.
      });
    });

    return () => {
      cancelled = true;
    };
  }, [queryClient, router]);

  return null;
}
