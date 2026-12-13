'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { q } from '@/lib/queries';
import { homeFeeds, todayISO } from '@/lib/home-feeds';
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

      const feeds = homeFeeds(todayISO());

      const warmHome = async () => {
        // Default (visible) tab of each section first, then the other tabs in the background.
        const [trendingDay, trendingWeek, popularMovies, popularTV, awards, events] = await Promise.all([
          queryClient.fetchQuery(feeds.trending('day').query),
          queryClient.fetchQuery(feeds.trending('week').query),
          queryClient.fetchQuery(feeds.latest.theater.query),
          queryClient.fetchQuery(feeds.popular.tv.query),
          queryClient.fetchQuery(q.awards()),
          queryClient.fetchQuery(q.events({ page: 0, size: 24, countryCode: 'US' })),
          ...[
            feeds.latest.upcoming,
            feeds.latest.streaming,
            feeds.latest.tv,
            feeds.popular.streaming,
            feeds.popular.rent,
            feeds.popular.topRated,
            feeds.free.movies,
            feeds.free.tv,
          ].map((f) => queryClient.prefetchQuery(f.query)),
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
