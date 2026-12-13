'use client';

import { Bookmark } from 'lucide-react';
import { CollectionPage } from '@/components/profile/CollectionPage';
import { clearWatchlist, getWatchlist, removeFromWatchlist } from '@/lib/watchlist';

export default function WatchlistPage() {
  return (
    <CollectionPage
      title="Watchlist"
      icon={<Bookmark className="h-5 w-5 text-emerald-400" />}
      event="watchlist:updated"
      storagePrefix="tf_watchlist_"
      load={getWatchlist}
      remove={removeFromWatchlist}
      clear={clearWatchlist}
      signInMessage="Sign in to save titles to watch later."
      emptyLabel="Your watchlist is empty"
      emptyHint="Tap the bookmark on any movie or TV page to add it."
    />
  );
}
