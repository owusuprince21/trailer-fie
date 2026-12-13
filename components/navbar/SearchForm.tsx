'use client';

import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useSmartPrefetch } from './use-smart-prefetch';
import type { NavSearch } from './use-nav-search';

type Props = { search: NavSearch; variant: 'desktop' | 'mobile'; onSubmitted?: () => void };

export function SearchForm({ search, variant, onSubmitted }: Props) {
  const prefetch = useSmartPrefetch();
  const mobile = variant === 'mobile';

  return (
    <form
      onSubmit={(e) => {
        search.submit(e);
        onSubmitted?.();
      }}
      className={cn('relative', !mobile && 'hidden lg:block')}
      aria-label={mobile ? 'Mobile search' : undefined}
    >
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
      <Input
        type="text"
        placeholder={mobile ? 'Search movies, TV, people...' : 'Search…'}
        value={search.query}
        onChange={(e) => search.setQuery(e.target.value)}
        onFocus={() => prefetch('/search')}
        aria-label={mobile ? undefined : 'Search'}
        className={cn(
          'pl-10 text-white placeholder:text-gray-300 bg-white/5 border-white/10 focus-visible:ring-sky-400/40',
          mobile ? 'w-full pr-28 text-base sm:text-[14px]' /* >=16px prevents iOS zoom */ : 'w-40 xl:w-64'
        )}
      />
      {mobile && (
        <Button
          type="submit"
          variant="brand"
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full px-4"
        >
          Search
        </Button>
      )}
    </form>
  );
}
