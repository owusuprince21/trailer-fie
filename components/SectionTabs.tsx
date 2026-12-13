'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent } from '@/components/tabs';
import Carousel from '@/components/Carousel';
import MovieCard from '@/components/MovieCard';
import { homeFeeds, todayISO, type Feed } from '@/lib/home-feeds';

/* =============================== Types =============================== */

type TrendingTab = 'today' | 'week';
type LatestTab = 'theater' | 'upcoming' | 'streaming' | 'tv';
type PopularTab = 'streaming' | 'rent' | 'tv' | 'topRated';
type FreeTab = 'movies' | 'tv';

interface SectionTabsProps {
  title: string;
  type: 'trending' | 'latest-trailers' | 'popular' | 'free-to-watch';
}

type Option = { value: string; label: string };

/* ============================= SwitchPills ============================ */
/** A lightweight, animated pill switcher that:
 *  - fits the active highlight to the container
 *  - uses equal columns so the slider width is always correct
 *  - shrinks nicely on mobile when there are 2 options (compactOnTwo)
 */
function SwitchPills({
  value,
  onValueChange,
  options,
  compactOnTwo = false,
}: {
  value: string;
  onValueChange: (v: string) => void;
  options: Option[];
  compactOnTwo?: boolean;
}) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const cols = options.length;
  const widthPct = 100 / cols;

  // Container sizing
  const baseContainer =
    'relative overflow-hidden rounded-full border bg-white/5 backdrop-blur-sm ' +
    'border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]';
  const spacing = 'p-1';
  const responsive =
    compactOnTwo && cols === 2
      ? // keep the bar tight when there are 2 options on small screens
        'w-full max-w-[280px] sm:max-w-[360px] md:max-w-none'
      : 'w-full md:w-auto';

  return (
    <div className={`${baseContainer} ${spacing} ${responsive}`}>
      {/* Equal-width grid so the slider width is always column width */}
      <div
        className="relative grid gap-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {/* Sliding highlight */}
        <div
          className="absolute top-0 left-0 h-full rounded-full
                     transition-transform duration-300 ease-out will-change-transform
                     bg-linear-to-r from-sky-500 to-fuchsia-500 hover:from-sky-400 hover:to-fuchsia-400 shadow-lg shadow-fuchsia-500/20"
          style={{
            width: `${widthPct}%`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
          aria-hidden
        />

        {/* Buttons */}
        {options.map((opt, i) => {
          const isActive = i === activeIndex;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onValueChange(opt.value)}
              className={`relative z-10 rounded-full px-3 md:px-4 py-1.5 md:py-2
                          font-semibold text-[13px] md:text-sm
                          transition-colors
                          ${isActive ? 'text-black' : 'text-white/90 hover:text-white'}`}
              aria-pressed={isActive}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* =========================== Skeletons ============================ */

function SkeletonCard() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/5">
      <div className="aspect-2/3 animate-pulse bg-white/10" />
      <div className="p-3">
        <div className="mb-2 h-4 w-4/5 animate-pulse rounded bg-white/10" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-white/10" />
      </div>
    </div>
  );
}

function SkeletonCarousel({ count = 8 }: { count?: number }) {
  return (
    <Carousel>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </Carousel>
  );
}

/* ===================== Cross-section de-duplication ====================
 * Sections are ordered (0 = first on the page). A title shown in an earlier
 * section is filtered out of later ones, so the same movie never repeats down
 * the page. Only what is actually visible (the active tab) is claimed.
 */

type Claim = { section: number; ids: string[] };
type FeedApi = {
  claim: (key: string, section: number, ids: string[]) => void;
  release: (key: string) => void;
  seenBefore: (section: number) => Set<string>;
};
const FeedCtx = createContext<{ api: FeedApi; version: number } | null>(null);

export function HomeFeedProvider({ children }: { children: React.ReactNode }) {
  const claims = useRef(new Map<string, Claim>());
  const [version, setVersion] = useState(0);

  const api = useMemo<FeedApi>(
    () => ({
      claim(key, section, ids) {
        const prev = claims.current.get(key);
        if (prev && prev.section === section && prev.ids.join() === ids.join()) return;
        claims.current.set(key, { section, ids });
        setVersion((v) => v + 1);
      },
      release(key) {
        if (claims.current.delete(key)) setVersion((v) => v + 1);
      },
      seenBefore(section) {
        const seen = new Set<string>();
        claims.current.forEach((c) => {
          if (c.section < section) c.ids.forEach((id) => seen.add(id));
        });
        return seen;
      },
    }),
    []
  );

  const value = useMemo(() => ({ api, version }), [api, version]);
  return <FeedCtx.Provider value={value}>{children}</FeedCtx.Provider>;
}

const SECTION_ORDER = { trending: 0, 'latest-trailers': 1, popular: 2, 'free-to-watch': 3 } as const;

/* ============================== Carousel ============================== */

function FeedCarousel({ feed, section, tab }: { feed: Feed; section: number; tab: string }) {
  const ctx = useContext(FeedCtx);
  const { data } = useQuery(feed.query);
  const results: any[] | undefined = data?.results;

  const key = `${section}:${tab}`;
  const items = useMemo(() => {
    if (!results) return null;
    const seen = ctx?.api.seenBefore(section);
    return results.filter((item) => item?.id && !seen?.has(`${feed.media}:${item.id}`));
    // `ctx.version` changes whenever an earlier section claims/releases titles
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results, ctx?.version, section, feed.media]);

  const signature = items?.map((i) => i.id).join(',') ?? '';
  useEffect(() => {
    if (!ctx || !items) return;
    ctx.api.claim(key, section, items.map((i) => `${feed.media}:${i.id}`));
    return () => ctx.api.release(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, key, section, feed.media, ctx?.api]);

  if (!items) return <SkeletonCarousel />;
  return (
    <Carousel>
      {items.map((item) => (
        <MovieCard key={item.id} movie={item} mediaType={feed.media} />
      ))}
    </Carousel>
  );
}

/* ============================= Main Component ============================= */

export default function SectionTabs({ title, type }: SectionTabsProps) {
  const section = SECTION_ORDER[type];
  const feeds = useMemo(() => homeFeeds(todayISO()), []);

  const [trendingValue, setTrendingValue] = useState<TrendingTab>('today');
  const [latestValue, setLatestValue] = useState<LatestTab>('theater');
  const [popularValue, setPopularValue] = useState<PopularTab>('streaming');
  const [freeValue, setFreeValue] = useState<FreeTab>('movies');

  const Header = ({ children }: { children: React.ReactNode }) => (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <div className="w-full md:w-auto">{children}</div>
    </div>
  );

  if (type === 'trending') {
    return (
      <Tabs value={trendingValue} onValueChange={(v) => setTrendingValue(v as TrendingTab)} className="w-full">
        <Header>
          <SwitchPills
            value={trendingValue}
            onValueChange={(v) => setTrendingValue(v as TrendingTab)}
            options={[
              { value: 'today', label: 'Today' },
              { value: 'week', label: 'This Week' },
            ]}
            compactOnTwo
          />
        </Header>
        <TabsContent value="today">
          <FeedCarousel feed={feeds.trending('day')} section={section} tab="today" />
        </TabsContent>
        <TabsContent value="week">
          <FeedCarousel feed={feeds.trending('week')} section={section} tab="week" />
        </TabsContent>
      </Tabs>
    );
  }

  if (type === 'latest-trailers') {
    return (
      <Tabs value={latestValue} onValueChange={(v) => setLatestValue(v as LatestTab)} className="w-full">
        <Header>
          <SwitchPills
            value={latestValue}
            onValueChange={(v) => setLatestValue(v as LatestTab)}
            options={[
              { value: 'theater', label: 'In Theaters' },
              { value: 'upcoming', label: 'Coming Soon' },
              { value: 'streaming', label: 'Streaming' },
              { value: 'tv', label: 'On TV' },
            ]}
          />
        </Header>
        {(Object.keys(feeds.latest) as LatestTab[]).map((tab) => (
          <TabsContent key={tab} value={tab}>
            <FeedCarousel feed={feeds.latest[tab]} section={section} tab={tab} />
          </TabsContent>
        ))}
      </Tabs>
    );
  }

  if (type === 'popular') {
    return (
      <Tabs value={popularValue} onValueChange={(v) => setPopularValue(v as PopularTab)} className="w-full">
        <Header>
          <SwitchPills
            value={popularValue}
            onValueChange={(v) => setPopularValue(v as PopularTab)}
            options={[
              { value: 'streaming', label: 'Streaming' },
              { value: 'rent', label: 'For Rent' },
              { value: 'tv', label: 'On TV' },
              { value: 'topRated', label: 'Top Rated' },
            ]}
          />
        </Header>
        {(Object.keys(feeds.popular) as PopularTab[]).map((tab) => (
          <TabsContent key={tab} value={tab}>
            <FeedCarousel feed={feeds.popular[tab]} section={section} tab={tab} />
          </TabsContent>
        ))}
      </Tabs>
    );
  }

  // free-to-watch
  return (
    <Tabs value={freeValue} onValueChange={(v) => setFreeValue(v as FreeTab)} className="w-full">
      <Header>
        <SwitchPills
          value={freeValue}
          onValueChange={(v) => setFreeValue(v as FreeTab)}
          options={[
            { value: 'movies', label: 'Movies' },
            { value: 'tv', label: 'TV' },
          ]}
          compactOnTwo
        />
      </Header>
      <TabsContent value="movies">
        <FeedCarousel feed={feeds.free.movies} section={section} tab="movies" />
      </TabsContent>
      <TabsContent value="tv">
        <FeedCarousel feed={feeds.free.tv} section={section} tab="tv" />
      </TabsContent>
    </Tabs>
  );
}
