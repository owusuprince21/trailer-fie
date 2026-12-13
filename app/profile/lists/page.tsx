'use client';

import { List as ListIcon } from 'lucide-react';
import { CollectionPage } from '@/components/profile/CollectionPage';
import { clearLists, getLists, removeFromLists } from '@/lib/lists';

export default function ListsPage() {
  return (
    <CollectionPage
      title="Lists"
      icon={<ListIcon className="h-5 w-5 text-sky-400" />}
      event="lists:updated"
      storagePrefix="tf_lists_"
      load={getLists}
      remove={removeFromLists}
      clear={clearLists}
      signInMessage="Sign in to build your own lists of titles."
      emptyLabel="You haven’t added anything to your lists"
      emptyHint="Use the plus icon on any movie or TV page."
    />
  );
}
