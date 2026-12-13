'use client';

import { Heart } from 'lucide-react';
import { CollectionPage } from '@/components/profile/CollectionPage';
import { clearFavorites, getFavorites, removeFavorite } from '@/lib/favorites';

export default function FavoritesPage() {
  return (
    <CollectionPage
      title="Favorites"
      icon={<Heart className="h-5 w-5 text-rose-400" />}
      event="favorites:updated"
      storagePrefix="tf_favorites_"
      load={getFavorites}
      remove={removeFavorite}
      clear={clearFavorites}
      signInMessage="Sign in to keep track of the movies and shows you love."
      emptyLabel="No favorites yet"
      emptyHint="Tap the heart on any movie or TV page to save it here."
    />
  );
}
