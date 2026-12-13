// app/profile/activity/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PosterFallback } from '@/components/PosterFallback';
import { useAuthGuard } from '@/components/profile/use-auth-guard';
import { EmptyBox, PageHeader, ProfileLoading, SignInCard } from '@/components/profile/states';
import { getWatchEvents, clearWatchEvents, WATCH_UPDATED_EVENT, type WatchEvent } from '@/lib/watch';
import { getImageUrl } from '@/lib/tmdb';

const hrefFor = (media: WatchEvent['media_type'], id: number) => (media === 'movie' ? `/movie/${id}` : `/tvs/${id}`);

export default function ActivityPage() {
  const { ready, user } = useAuthGuard();
  const [watches, setWatches] = useState<WatchEvent[]>([]);
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return;
    const refresh = () => setWatches([...getWatchEvents(uid)].sort((a, b) => b.watchedAt - a.watchedAt));
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key?.includes(`tf_watch_events_${uid}`)) refresh();
    };
    window.addEventListener(WATCH_UPDATED_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(WATCH_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, [uid]);

  if (!ready) return <ProfileLoading />;
  if (!user)
    return (
      <SignInCard
        icon={<PlayCircle />}
        title="See your watch history"
        message="Sign in to see the trailers you have watched."
      />
    );

  const clearAll = () => {
    if (!window.confirm('Clear your whole watch history?')) return;
    clearWatchEvents(user.uid);
    setWatches([]);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader icon={<PlayCircle className="h-5 w-5 text-sky-300" />} title="Watch history" count={watches.length}>
        {watches.length > 0 && (
          <Button variant="glass" onClick={clearAll}>
            Clear history
          </Button>
        )}
      </PageHeader>

      {watches.length === 0 ? (
        <EmptyBox
          label="No trailer watches yet"
          hint="Watch any trailer and it will show up here."
          action={
            <Button asChild variant="brand">
              <Link href="/movies/popular">Find a trailer</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {watches.map((w) => {
            const name = (w.media_type === 'movie' ? w.title ?? w.name : w.name ?? w.title) ?? 'Untitled';
            return (
              <li key={`${w.media_type}-${w.id}-${w.watchedAt}`}>
                <Link
                  href={hrefFor(w.media_type, w.id)}
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-2.5 transition hover:bg-white/10"
                >
                  <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-md bg-white/10">
                    {w.poster_path ? (
                      <Image src={getImageUrl(w.poster_path, 'w185')} alt="" fill sizes="44px" className="object-cover" />
                    ) : (
                      <PosterFallback />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-white">{name}</span>
                    <span className="block text-xs text-white/60">
                      {w.media_type === 'movie' ? 'Movie' : 'TV'} · {new Date(w.watchedAt).toLocaleString()}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
