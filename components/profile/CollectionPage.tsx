'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { PosterFallback } from '@/components/PosterFallback';
import { Button } from '@/components/ui/button';
import { getImageUrl } from '@/lib/tmdb';
import { notify } from '@/lib/notify';
import { useAuthGuard } from './use-auth-guard';
import { EmptyBox, PageHeader, ProfileLoading, SignInCard } from './states';

export type CollectionItem = {
  id: number;
  media_type: 'movie' | 'tvs';
  title?: string;
  name?: string;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
};

type Props = {
  title: string;
  icon: ReactNode;
  /** window event fired by the store when it changes, e.g. 'favorites:updated' */
  event: string;
  /** localStorage key prefix, to react to changes from other tabs */
  storagePrefix: string;
  load: (uid: string) => CollectionItem[];
  remove: (uid: string, id: number) => unknown;
  clear: (uid: string) => void;
  signInMessage: string;
  emptyLabel: string;
  emptyHint: string;
};

/** Shared page for the poster-grid collections (Favorites, Watchlist, Lists). */
export function CollectionPage(props: Props) {
  const { title, icon, event, storagePrefix, load, remove, clear } = props;
  const { ready, user } = useAuthGuard();
  const [items, setItems] = useState<CollectionItem[]>([]);
  const uid = user?.uid;

  const refresh = useCallback(() => {
    if (uid) setItems(load(uid));
  }, [uid, load]);

  useEffect(() => {
    if (!uid) return;
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key?.includes(storagePrefix)) refresh();
    };
    window.addEventListener(event, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(event, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, [uid, event, storagePrefix, refresh]);

  if (!ready) return <ProfileLoading />;
  if (!user) return <SignInCard icon={icon} title={`Sign in to see your ${title.toLowerCase()}`} message={props.signInMessage} />;

  const removeOne = (id: number) => {
    remove(user.uid, id);
    setItems((prev) => prev.filter((m) => m.id !== id));
    notify({ once: true, title: 'Removed', description: `Removed from ${title.toLowerCase()}.` });
  };

  const clearAll = () => {
    if (!window.confirm(`Remove everything from your ${title.toLowerCase()}?`)) return;
    clear(user.uid);
    setItems([]);
    notify({ once: true, title: 'Cleared', description: `${title} cleared.` });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader icon={icon} title={title} count={items.length}>
        {items.length > 0 && (
          <Button variant="glass" onClick={clearAll}>
            Clear all
          </Button>
        )}
      </PageHeader>

      {items.length === 0 ? (
        <EmptyBox
          label={props.emptyLabel}
          hint={props.emptyHint}
          action={
            <Button asChild variant="brand">
              <Link href="/movies/popular">Browse popular movies</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((it) => {
            const href = it.media_type === 'tvs' ? `/tvs/${it.id}` : `/movie/${it.id}`;
            const name = it.title || it.name || 'Untitled';
            const year = (it.release_date || it.first_air_date || '').slice(0, 4);
            return (
              <li
                key={`${it.media_type}-${it.id}`}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 transition hover:-translate-y-0.5 hover:bg-white/10"
              >
                <Link href={href} className="block">
                  <div className="relative aspect-2/3">
                    {it.poster_path ? (
                      <Image
                        src={getImageUrl(it.poster_path, 'w342')}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
                        className="object-cover"
                      />
                    ) : (
                      <PosterFallback />
                    )}
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => removeOne(it.id)}
                  aria-label={`Remove ${name}`}
                  title="Remove"
                  className="absolute right-2 top-2 inline-flex items-center justify-center rounded-full bg-black/65 p-2 text-white opacity-100 backdrop-blur transition hover:bg-rose-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="p-2.5">
                  <Link href={href} className="line-clamp-2 text-sm font-medium text-white hover:text-sky-300">
                    {name}
                  </Link>
                  <p className="mt-0.5 text-xs text-white/60">
                    {it.media_type === 'tvs' ? 'TV' : 'Movie'}
                    {year && ` · ${year}`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
