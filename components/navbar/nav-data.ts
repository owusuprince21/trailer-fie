export type NavItem = { label: string; href: string };

export const MOVIE_ITEMS: NavItem[] = [
  { label: 'Popular', href: '/movies/popular' },
  { label: 'Airing Today', href: '/movies/airing-today' },
  { label: 'On TV', href: '/movies/on-tv' },
  { label: 'Top Rated', href: '/movies/top-rated' },
];

export const TV_ITEMS: NavItem[] = [
  { label: 'Popular', href: '/tv/popular' },
  { label: 'Airing Today', href: '/tv/airing-today' },
  { label: 'On TV', href: '/tv/on-tv' },
  { label: 'Top Rated', href: '/tv/top-rated' },
];

export const PRIMARY_LINKS: NavItem[] = [
  { label: 'People', href: '/people' },
  { label: 'Awards', href: '/awards' },
  { label: 'Events', href: '/events' },
];

export const PROFILE_LINKS: NavItem[] = [
  { label: 'View Profile', href: '/profile' },
  { label: 'Lists', href: '/profile/lists' },
  { label: 'Favorites', href: '/profile/favorites' },
  { label: 'Watchlist', href: '/profile/watchlist' },
  { label: 'Activity', href: '/profile/activity' },
];
