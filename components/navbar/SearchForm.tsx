'use client';

import { useRef } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useSmartPrefetch } from './use-smart-prefetch';
import { SuggestionList } from '@/components/search/SuggestionList';
import { useSearchSuggest } from '@/components/search/use-search-suggest';

type Props = { variant: 'desktop' | 'mobile'; onSubmitted?: () => void; hidden?: boolean };

export function SearchForm({ variant, onSubmitted, hidden }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const search = useSearchSuggest(boxRef);
  const prefetch = useSmartPrefetch();
  const mobile = variant === 'mobile';

  return (
    <form
      onSubmit={(e) => {
        search.submit(e);
        onSubmitted?.();
      }}
      className={cn(
        'relative',
        !mobile && 'hidden transition-opacity duration-200 lg:block',
        // Desktop navbar search only appears once the hero search has scrolled out of view
        !mobile && hidden && 'lg:pointer-events-none lg:opacity-0'
      )}
      aria-hidden={!mobile && hidden ? true : undefined}
      aria-label={mobile ? 'Mobile search' : undefined}
    >
      <div ref={boxRef} className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
      <Input
        type="text"
        placeholder={mobile ? 'Search movies, TV, people...' : 'Search…'}
        value={search.query}
        onChange={(e) => search.setQuery(e.target.value)}
        onFocus={() => {
          prefetch('/search');
          search.setOpen(true);
        }}
        onKeyDown={search.onKeyDown}
        autoComplete="off"
        tabIndex={!mobile && hidden ? -1 : undefined}
        aria-label={mobile ? undefined : 'Search'}
        className={cn(
          'pl-10 text-white placeholder:text-gray-300 bg-white/5 border-white/10 focus-visible:border-sky-300/60 focus-visible:ring-0 focus-visible:ring-offset-0',
          mobile ? 'w-full pr-28 text-base sm:text-[14px]' /* >=16px prevents iOS zoom */ : 'w-40 xl:w-64'
        )}
      />
      <SuggestionList s={search} id={`${variant}-nav-suggestions`} className={mobile ? undefined : 'left-auto w-96'} />
      {mobile && (
        <Button
          type="submit"
          variant="brand"
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full px-4"
        >
          Search
        </Button>
      )}
      </div>
    </form>
  );
}
