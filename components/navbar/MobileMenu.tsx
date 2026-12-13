'use client';

import { createPortal } from 'react-dom';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { MobileAccordion } from './MobileAccordion';
import { SearchForm } from './SearchForm';
import { UserAvatar } from './UserMenu';
import { useSmartPrefetch } from './use-smart-prefetch';
import { MOVIE_ITEMS, PRIMARY_LINKS, PROFILE_LINKS, TV_ITEMS, type NavItem } from './nav-data';
import type { NavAuth } from './use-nav-auth';
import type { NavSearch } from './use-nav-search';

export type MobileDropdownKey = 'movies' | 'tv' | 'genres' | null;

type Props = {
  auth: NavAuth;
  search: NavSearch;
  genreItems: NavItem[];
  genresLoading: boolean;
  openDropdown: MobileDropdownKey;
  setOpenDropdown: (updater: (prev: MobileDropdownKey) => MobileDropdownKey) => void;
  onClose: () => void;
};

/** Mobile overlay panel, rendered in a portal above the hero. */
export function MobileMenu({ auth, search, genreItems, genresLoading, openDropdown, setOpenDropdown, onClose }: Props) {
  const prefetch = useSmartPrefetch();
  const { user, authReady } = auth;

  const closeAll = () => {
    onClose();
    setOpenDropdown(() => null);
  };
  const toggle = (key: Exclude<MobileDropdownKey, null>) => () =>
    setOpenDropdown((prev) => (prev === key ? null : key));

  return createPortal(
    <div
      className={cn(
        'fixed inset-x-0 top-16 bottom-0 z-2147483646 overflow-y-auto text-white pointer-events-auto',
        'bg-neutral-950/90 backdrop-blur-md'
      )}
    >
      <div className="px-4 py-3 pb-24">
        {authReady && user && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <UserAvatar user={user} className="h-10 w-10 ring-1 ring-white/20" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.displayName}</p>
              <p className="truncate text-xs text-gray-300">{user.email}</p>
            </div>
          </div>
        )}

        <MobileAccordion label="Movies" open={openDropdown === 'movies'} onToggle={toggle('movies')} items={MOVIE_ITEMS} onItemClick={closeAll} />
        <MobileAccordion label="TV Series" open={openDropdown === 'tv'} onToggle={toggle('tv')} items={TV_ITEMS} onItemClick={closeAll} />
        <MobileAccordion
          label={genresLoading ? 'Movie Category…' : 'Movie Category'}
          open={openDropdown === 'genres'}
          onToggle={toggle('genres')}
          items={genreItems}
          scrollable
          maxHeightClass="max-h-[40vh]"
          onItemClick={closeAll}
        />

        <div className="mt-2 flex flex-col gap-1">
          {PRIMARY_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch
              onMouseEnter={() => prefetch(l.href)}
              className="rounded-lg px-3 py-2 text-sm hover:bg-white/5"
              onClick={onClose}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {authReady && user && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {PROFILE_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg bg-white/5 px-3 py-2 text-sm hover:bg-white/10" onClick={onClose}>
                {l.label}
              </Link>
            ))}
            <button
              onClick={() => {
                auth.signOut();
                onClose();
              }}
              className="rounded-lg bg-red-600/20 px-3 py-2 text-sm hover:bg-red-600/30 text-red-200"
            >
              Logout
            </button>
          </div>
        )}

        <div className="mt-4 border-t border-white/10 pt-4">
          <SearchForm search={search} variant="mobile" onSubmitted={onClose} />
        </div>
      </div>
    </div>,
    document.body
  );
}
