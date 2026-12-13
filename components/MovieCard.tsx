'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQueryClient } from '@tanstack/react-query';
import { Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  getImageUrl,
  formatYear,
  formatVoteAverage,
  getVoteAverageColor,
} from '@/lib/tmdb';
import { prefetchMovie, prefetchTV } from '@/lib/prefetch';

interface MovieCardProps {
  movie: any;
  mediaType: 'movie' | 'tvs';
}

const RING_COLOR: Record<string, string> = {
  green: 'text-emerald-400',
  orange: 'text-amber-400',
  red: 'text-rose-400',
  gray: 'text-gray-400',
};

export default function MovieCard({ movie, mediaType }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const prefetchedRef = useRef(false);
  const queryClient = useQueryClient();

  if (!movie) return null;

  const title =
    mediaType === 'movie' ? movie?.title ?? 'Untitled' : movie?.name ?? 'Untitled';
  const releaseDate =
    mediaType === 'movie' ? movie?.release_date : movie?.first_air_date;
  const year = formatYear(releaseDate);
  const score = formatVoteAverage(movie?.vote_average ?? 0);
  const scoreColor = getVoteAverageColor(movie?.vote_average ?? 0);

  const doPrefetch = async () => {
    if (prefetchedRef.current || !movie?.id) return;
    try {
      if (mediaType === 'movie') {
        await prefetchMovie(queryClient, movie.id);
      } else {
        await prefetchTV(queryClient, movie.id);
      }
      prefetchedRef.current = true;
    } catch {
      // ignore prefetch errors; page will still fetch on navigate
    }
  };

  return (
    <motion.div
      className="relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-white/4 shadow-lg shadow-black/30 transition-colors group hover:border-white/25 hover:bg-white/8"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        href={`/${mediaType}/${movie.id}`}
        prefetch
        className="flex h-full flex-col"
        onMouseEnter={doPrefetch}
        onFocus={doPrefetch}
        onTouchStart={doPrefetch}
      >
        <div className="relative aspect-2/3 overflow-hidden">
          {!imageError && movie?.poster_path ? (
            <Image
              src={getImageUrl(movie.poster_path)}
              alt={title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-white/5">
              <span className="text-sm text-gray-400">No Image</span>
            </div>
          )}

          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-black/60 flex items-center justify-center"
            >
              <Button variant="glass">
                <Play className="h-4 w-4 sm:mr-1.5" />
                <span className="hidden sm:inline">Watch Trailer</span>
              </Button>
            </motion.div>
          )}

          {/* User Score */}
          <div className="absolute bottom-1.5 left-1.5">
            <div className="relative h-8 w-8">
              <svg className="h-8 w-8 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-white/20"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="transparent"
                  strokeDasharray="100"
                  strokeDashoffset="0"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={RING_COLOR[scoreColor] ?? RING_COLOR.gray}
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="transparent"
                  strokeDasharray="100"
                  strokeDashoffset={100 - (movie?.vote_average ?? 0) * 10}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-[9px] font-bold text-white">
                  {score}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fixed-height text block to keep every card the same height */}
        <div className="p-2.5">
          <h3
            className="mb-0.5 text-xs font-semibold leading-snug text-white transition-colors line-clamp-2 group-hover:text-sky-300 sm:text-sm"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minHeight: '2.6em',
            }}
          >
            {title}
          </h3>
          <p className="text-[11px] text-gray-400 sm:text-xs">{year}</p>
        </div>
      </Link>
    </motion.div>
  );
}
