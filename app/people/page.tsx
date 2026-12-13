'use client';

import { Suspense, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import NextDynamic from 'next/dynamic';
const Navbar = NextDynamic(() => import('@/components/Navbar'), { ssr: false });
import Footer from '@/components/Footer';
import PersonCard from '@/components/PersonCard';
import { Pagination } from '@/components/Pagination';
import { SuggestionList } from '@/components/search/SuggestionList';
import { useSearchSuggest } from '@/components/search/use-search-suggest';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePopularPeople, useSearchPeople } from '@/lib/queries';

const PAGE_SIZE = 24; // divides evenly into the 2 / 4 / 6 column grids

export default function PeoplePage() {
  return (
    <Suspense fallback={null}>
      <PeoplePageContent />
    </Suspense>
  );
}

function PeoplePageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const gridRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // The URL is the source of truth, so pages are shareable and Back works
  const query = (sp.get('q') || '').trim();
  const page = Math.max(1, Number.parseInt(sp.get('page') || '1', 10) || 1);

  const go = (next: { q?: string; page?: number }) => {
    const params = new URLSearchParams();
    const q = next.q ?? query;
    if (q) params.set('q', q);
    if (next.page && next.page > 1) params.set('page', String(next.page));
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const search = useSearchSuggest(boxRef, { peopleOnly: true, initialQuery: query, onSubmitTerm: (term) => go({ q: term, page: 1 }) });

  const popular = usePopularPeople(page, PAGE_SIZE);
  const found = useSearchPeople(query, page, PAGE_SIZE);
  const active = query ? found : popular;
  const data = active.data;
  const people = data?.results ?? [];
  const totalPages = data?.total_pages ?? 1;
  const loading = active.isLoading || (active.isFetching && active.isPlaceholderData);

  const changePage = (next: number) => {
    go({ page: next });
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clear = () => {
    search.setQuery('');
    search.setOpen(false);
    go({ q: '', page: 1 });
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="brand-glow pt-28 pb-14">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 text-4xl font-bold text-white md:text-5xl">Popular People</h1>
          <p className="mb-8 text-xl text-gray-300">Discover your favorite movie stars and celebrities</p>

          <form onSubmit={search.submit} className="mx-auto max-w-2xl">
            <div ref={boxRef} className="relative">
              <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-xl transition-colors focus-within:border-sky-300/60 focus-within:bg-white/15">
                <span className="pointer-events-none pl-4 text-gray-300">
                  <Search className="h-5 w-5" />
                </span>
                <Input
                  type="text"
                  placeholder="Search actors, directors, celebrities..."
                  value={search.query}
                  onChange={(e) => search.setQuery(e.target.value)}
                  onKeyDown={search.onKeyDown}
                  onFocus={() => search.setOpen(true)}
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={search.open}
                  aria-controls="people-suggestions"
                  className="h-12 flex-1 border-0 bg-transparent px-2 text-[16px] text-white placeholder:text-gray-400 focus-visible:border-0 focus-visible:ring-0 md:text-lg"
                />
                {(query || search.query) && (
                  <Button type="button" onClick={clear} variant="glass" className="rounded-full px-4">
                    Clear
                  </Button>
                )}
                <div className="pr-2">
                  <Button type="submit" variant="brand" className="h-10 rounded-full px-6">
                    Search
                  </Button>
                </div>
              </div>
              <SuggestionList s={search} id="people-suggestions" />
            </div>
          </form>
        </div>
      </section>

      <section ref={gridRef} className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-bold text-white">
            {query ? `Results for “${query}”` : 'Popular People'}
          </h2>
          {!loading && data && data.total_results > 0 && (
            <p className="text-sm text-gray-400">
              Page {page} of {totalPages.toLocaleString()}
            </p>
          )}
        </div>

        <Pagination page={page} totalPages={totalPages} onChange={changePage} className="mb-8" />

        {loading ? (
          <PeopleSkeletonGrid />
        ) : people.length > 0 ? (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 xl:grid-cols-6">
            {people.map((person) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="text-gray-400">
              {query ? `No people found for “${query}”.` : 'No people to show right now.'}
            </p>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={changePage} className="mt-12" />
      </section>

      <Footer />
    </div>
  );
}

/* ---------------- Skeletons ---------------- */

function PeopleSkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-6 md:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: PAGE_SIZE }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-lg">
          <Skeleton className="aspect-2/3 w-full rounded-lg" />
          <div className="mt-3 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
