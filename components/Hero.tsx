'use client';

import { useRef } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePopular, useMovieVideos } from '@/lib/queries';
import { getBackdropUrl } from '@/lib/tmdb';
import { SuggestionList } from '@/components/search/SuggestionList';
import { useSearchSuggest } from '@/components/search/use-search-suggest';

export default function Hero() {
  const searchRef = useRef<HTMLDivElement>(null);
  const search = useSearchSuggest(searchRef);

  const { data: popularMovies } = usePopular('movie');
  const backgroundMovie = popularMovies?.results?.[14];

  const movieId = backgroundMovie?.id ?? 0;
  const { data: videos } = useMovieVideos(movieId);

  const trailer = videos?.results?.find(
    (v: any) => v.site === 'YouTube' && v.type === 'Trailer'
  );
  const trailerId = trailer?.key || '';

  const backgroundImage = backgroundMovie
    ? getBackdropUrl(backgroundMovie.backdrop_path, 'w1280')
    : null;

  return (
    <section className="relative isolate z-20 flex h-[78vh] min-h-[600px] items-center justify-center [container-type:size] md:h-[85vh]">
      {/* Poster underlay: always present so the hero never looks empty while the video loads */}
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
      )}

      {/* Background video, sized to cover the whole hero (which sits under the fixed navbar).
          Oversized by 20% so YouTube's title bar and watermark are cropped off. */}
      {trailerId && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <iframe
            className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 border-0 [height:max(120cqh,67.5cqw)] [width:max(120cqw,213.33cqh)]"
            src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&mute=1&controls=0&playsinline=1&loop=1&playlist=${trailerId}&modestbranding=1&rel=0&iv_load_policy=3&disablekb=1&fs=0`}
            title="Background trailer"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen={false}
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      )}

      {/* Dark overlay */}
      <div className="hero-overlay absolute inset-0" />

      {/* Content */}
      <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">Welcome to Trailer Fie</h1>
          <p className="text-xl md:text-2xl mb-4 text-gray-200">Watch millions of movie trailers here</p>
          <p className="text-lg md:text-xl mb-8 text-gray-300">Discover your favorite movie star here</p>

          <form onSubmit={search.submit} className="mt-8 md:mt-10 mx-auto max-w-2xl">
            <div ref={searchRef} className="relative">
              <div className="relative">
              <div data-hero-search className="group flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-colors focus-within:border-sky-300/60 focus-within:bg-white/15">
                <span className="pl-4 md:pl-5 text-gray-200/80 pointer-events-none">
                  <Search className="h-5 w-5 md:h-5 md:w-5" />
                </span>
                <Input
                  type="text"
                  placeholder="Search for movies, TV Series, people..."
                  value={search.query}
                  onChange={(e) => search.setQuery(e.target.value)}
                  onKeyDown={search.onKeyDown}
                  onFocus={() => search.setOpen(true)}
                  autoComplete="off"
                  role="combobox"
                  aria-expanded={search.open}
                  aria-controls="hero-suggestions"
                  className="h-14 md:h-15 flex-1 bg-transparent border-0 outline-hidden focus:outline-hidden focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-base md:text-lg placeholder:text-gray-300 text-white px-0"
                />
                <div className="pr-2 md:pr-2.5">
                  <Button
                    type="submit"
                    variant="brand"
                    className="h-11 md:h-12 rounded-full px-5 md:px-6 font-semibold"
                  >
                    Search
                  </Button>
                </div>
              </div>

              <SuggestionList s={search} id="hero-suggestions" />
              </div>

              <div className="mt-3 flex flex-wrap justify-center gap-x-2 gap-y-1 text-sm text-gray-200/80">
                <span className="opacity-80">Try:</span>
                <button type="button" onClick={() => search.setQuery('Oppenheimer')} className="underline-offset-4 hover:underline">
                  Oppenheimer
                </button>
                <span>•</span>
                <button type="button" onClick={() => search.setQuery('Dune: Part Two')} className="underline-offset-4 hover:underline">
                  Dune: Part Two
                </button>
                <span>•</span>
                <button type="button" onClick={() => search.setQuery('Zendaya')} className="underline-offset-4 hover:underline">
                  Zendaya
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>

    </section>
  );
}
