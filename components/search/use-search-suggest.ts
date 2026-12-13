'use client';

import { useEffect, useMemo, useState, type RefObject } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { q } from '@/lib/queries';
import { getImageUrl } from '@/lib/tmdb';

export type Suggestion = {
  key: string;
  title: string;
  subtitle: string;
  image: string | null;
  person?: boolean;
  href: string;
};

const MIN_CHARS = 2;
const MAX_ITEMS = 6;

/** Live search-as-you-type: debounced TMDB multi-search, keyboard navigation, outside-click close. */
export function useSearchSuggest(containerRef: RefObject<HTMLElement | null>) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 200);
    return () => clearTimeout(t);
  }, [query]);

  const enabled = debounced.length >= MIN_CHARS;
  const { data, isFetching } = useQuery(q.search(enabled ? debounced : ''));

  const items = useMemo<Suggestion[]>(() => {
    if (!enabled) return [];
    const out: Suggestion[] = [];
    for (const r of data?.results ?? []) {
      if (r.media_type === 'movie') {
        out.push({
          key: `movie-${r.id}`,
          title: r.title ?? 'Untitled',
          subtitle: ['Movie', r.release_date?.slice(0, 4)].filter(Boolean).join(' · '),
          image: r.poster_path ? getImageUrl(r.poster_path, 'w92') : null,
          href: `/movie/${r.id}`,
        });
      } else if (r.media_type === 'tv') {
        out.push({
          key: `tv-${r.id}`,
          title: r.name ?? 'Untitled',
          subtitle: ['TV Series', r.first_air_date?.slice(0, 4)].filter(Boolean).join(' · '),
          image: r.poster_path ? getImageUrl(r.poster_path, 'w92') : null,
          href: `/tvs/${r.id}`,
        });
      } else if (r.media_type === 'person') {
        out.push({
          key: `person-${r.id}`,
          title: r.name ?? 'Unknown',
          subtitle: ['Person', r.known_for_department].filter(Boolean).join(' · '),
          image: r.profile_path ? getImageUrl(r.profile_path, 'w92') : null,
          person: true,
          href: `/person/${r.id}`,
        });
      }
      if (out.length >= MAX_ITEMS) break;
    }
    return out;
  }, [data, enabled]);

  // Close on outside click
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [containerRef]);

  const changeQuery = (value: string) => {
    setQuery(value);
    setActive(-1);
    setOpen(true);
  };

  const select = (item: Suggestion) => {
    setOpen(false);
    setActive(-1);
    router.push(item.href);
  };

  const seeAll = () => {
    const term = query.trim();
    if (!term) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && items[active]) select(items[active]);
    else seeAll();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return setOpen(false);
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    }
  };

  return {
    query,
    setQuery: changeQuery,
    items,
    active,
    setActive,
    open: open && query.trim().length >= MIN_CHARS,
    setOpen,
    loading: isFetching,
    settled: enabled && !isFetching,
    select,
    seeAll,
    submit,
    onKeyDown,
  };
}

export type SearchSuggest = ReturnType<typeof useSearchSuggest>;
