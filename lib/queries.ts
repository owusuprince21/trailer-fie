// lib/queries.ts — TanStack Query options, hooks and shared response types

import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiGet } from './api';
import type { MovieEvent } from './events';

/* ----------------------------------------
   Shared types (export so pages can import)
----------------------------------------- */

export type MultiResult =
  | {
      media_type: 'movie';
      id: number;
      title?: string;
      release_date?: string;
      poster_path?: string | null;
      overview?: string;
    }
  | {
      media_type: 'tv';
      id: number;
      name?: string;
      first_air_date?: string;
      poster_path?: string | null;
      overview?: string;
    }
  | {
      media_type: 'person';
      id: number;
      name?: string;
      profile_path?: string | null;
      known_for_department?: string;
    }

| {
      media_type: 'collection';
      id: number;
      name?: string;
      profile_path?: string | null;
      known_for_department?: string;
    }
  | {
      media_type: 'company';
      id: number;
      name?: string;
      profile_path?: string | null;
      known_for_department?: string;
    }
  | {
      media_type: 'keyword';
      id: number;
      name?: string;
      profile_path?: string | null;
      known_for_department?: string;
    }
  | {
      media_type: 'network';
      id: number;
      name?: string;
      profile_path?: string | null;
      known_for_department?: string;
    }
  | {
      media_type: 'award';
      id: number;
      name?: string;
      profile_path?: string | null;
      known_for_department?: string;
    };

export interface SearchMultiResponse {
  page: number;
  results: MultiResult[];
  total_pages: number;
  total_results: number;
}

export interface PersonSummary {
  id: number;
  name: string;
  profile_path?: string | null;
  known_for_department?: string;
  popularity?: number;
  known_for?: { id: number; media_type?: string; title?: string; name?: string }[];
}

export interface PeoplePage {
  page: number;
  results: PersonSummary[];
  total_pages: number;
  total_results: number;
}

export interface PersonDetails {
  id: number;
  name: string;
  profile_path?: string | null;
  homepage?: string | null;
  biography?: string;
  known_for_department?: string;
  birthday?: string;
  deathday?: string | null;
  place_of_birth?: string;
  also_known_as?: string[];
  gender?: number;
}

export interface CombinedCredits {
  cast: Array<{
    id: number;
    media_type: 'movie' | 'tv';
    title?: string;
    name?: string;
    character?: string;
    poster_path?: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_count?: number;
    popularity?: number;
  }>;
  crew: Array<{
    id: number;
    media_type: 'movie' | 'tv';
    title?: string;
    name?: string;
    job?: string;
    department?: string;
    poster_path?: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_count?: number;
    popularity?: number;
  }>;
}

export interface ExternalIds {
  imdb_id?: string | null;
  facebook_id?: string | null;
  instagram_id?: string | null;
  twitter_id?: string | null;
}

export interface PersonSummary {
  knownCredits?: number;
  contentScore?: number;
  awards?: {
    wins?: number;
    nominations?: number;
  };
}

export interface AwardSummary {
  id: string;
  slug: string;
  name: string;
  date?: string;
  imageUrl?: string;
  tmdbUrl: string;
}

export interface AwardDetails extends AwardSummary {
  description?: string;
  logoUrl?: string;
  backdropUrl?: string;
  ceremonies: Array<{
    id: string;
    name: string;
    year?: string;
    tmdbUrl: string;
  }>;
  categories: Array<{
    slug: string;
    name: string;
    tmdbUrl: string;
  }>;
  mostAwardedMovies: AwardHighlight[];
  mostAwardedPeople: AwardHighlight[];
  mostNominatedMovies: AwardHighlight[];
  mostNominatedPeople: AwardHighlight[];
}

export interface AwardHighlight {
  id: string;
  mediaType: 'movie' | 'tv' | 'person';
  name: string;
  imageUrl?: string;
  nominations?: string;
  wins?: string;
  href: string;
}

export interface EventsResponse {
  configured: boolean;
  source: string;
  message?: string;
  events: MovieEvent[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface EventDetailsResponse {
  configured: boolean;
  source: string;
  message?: string;
  event: MovieEvent | null;
}

/* ----------------------------------------
   Query config
----------------------------------------- */

export const QUERY_STALE_TIME = 1000 * 60 * 30;
export const QUERY_GC_TIME = 1000 * 60 * 60 * 4;

type Media = 'movie' | 'tv';
type Params = Record<string, string | number | boolean | undefined>;

// Responses from the TMDB proxy are passed through untyped list/detail payloads;
// consumers narrow them locally.
type Json = any;

const tmdb = <T = Json>(path: string, params?: Params, signal?: AbortSignal) =>
  apiGet<T>(`/api/tmdb/${path}`, params, signal);

const base = { staleTime: QUERY_STALE_TIME, gcTime: QUERY_GC_TIME } as const;

/* ----------------------------------------
   Query option factories (used by hooks AND prefetchers)
----------------------------------------- */

/** TMDB serves 20 results per page and caps lists at 500 pages. */
const TMDB_PAGE_SIZE = 20;
const TMDB_MAX_PAGES = 500;

/** Re-slice TMDB's 20-per-page lists into pages of `size` (fetching the 1–2 TMDB pages that cover it). */
async function pagedPeople(path: string, params: Params, page: number, size: number, signal?: AbortSignal): Promise<PeoplePage> {
  const from = (page - 1) * size; // 0-based index into the full list
  const first = Math.floor(from / TMDB_PAGE_SIZE) + 1;
  const last = Math.floor((from + size - 1) / TMDB_PAGE_SIZE) + 1;
  const fetched = await Promise.all(
    Array.from({ length: Math.min(last, TMDB_MAX_PAGES) - first + 1 }, (_, i) =>
      tmdb<PeoplePage>(path, { ...params, page: first + i }, signal)
    )
  );
  const offset = from - (first - 1) * TMDB_PAGE_SIZE;
  const total = Math.min(fetched[0]?.total_results ?? 0, TMDB_MAX_PAGES * TMDB_PAGE_SIZE);
  return {
    page,
    results: fetched.flatMap((r) => r.results ?? []).slice(offset, offset + size),
    total_results: total,
    total_pages: Math.max(1, Math.ceil(total / size)),
  };
}


export const q = {
  trending: (media: Media, window: 'day' | 'week') =>
    queryOptions({ ...base, queryKey: ['tmdb', 'trending', media, window], queryFn: ({ signal }) => tmdb(`trending/${media}/${window}`, undefined, signal) }),
  /** TMDB list endpoint. `pages` > 1 merges consecutive pages (used where later de-duplication thins the list). */
  list: (media: Media, list: string, pages = 1) =>
    queryOptions({
      ...base,
      queryKey: pages > 1 ? ['tmdb', media, 'list', list, pages] : ['tmdb', media, 'list', list],
      queryFn: async ({ signal }) => {
        if (pages === 1) return tmdb(`${media}/${list}`, undefined, signal);
        const all = await Promise.all(
          Array.from({ length: pages }, (_, i) => tmdb(`${media}/${list}`, { page: i + 1 }, signal))
        );
        return { ...all[0], results: all.flatMap((r) => r.results ?? []) };
      },
    }),
  /** TMDB discover. `pages` > 1 merges consecutive pages (for feeds that get thinned by de-duplication). */
  discover: (media: Media, params: Params = {}, pages = 1) =>
    queryOptions({
      ...base,
      queryKey: pages > 1 ? ['tmdb', 'discover', media, params, pages] : ['tmdb', 'discover', media, params],
      queryFn: async ({ signal }) => {
        if (pages === 1) return tmdb(`discover/${media}`, params, signal);
        const start = Number(params.page ?? 1);
        const all = await Promise.all(
          Array.from({ length: pages }, (_, i) => tmdb(`discover/${media}`, { ...params, page: start + i }, signal))
        );
        return { ...all[0], results: all.flatMap((r) => r.results ?? []) };
      },
      placeholderData: (prev) => prev,
    }),
  genres: (media: Media = 'movie') =>
    queryOptions({ ...base, staleTime: Infinity, queryKey: ['tmdb', 'genres', media], queryFn: ({ signal }) => tmdb<{ genres: { id: number; name: string }[] }>(`genre/${media}/list`, { language: 'en-US' }, signal) }),
  details: (media: Media, id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', media, id], queryFn: ({ signal }) => tmdb(`${media}/${id}`, undefined, signal), enabled: Boolean(id) }),
  credits: (media: Media, id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', media, id, 'credits'], queryFn: ({ signal }) => tmdb(`${media}/${id}/credits`, undefined, signal), enabled: Boolean(id) }),
  videos: (media: Media, id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', media, id, 'videos'], queryFn: ({ signal }) => tmdb(`${media}/${id}/videos`, undefined, signal), enabled: Boolean(id) }),
  images: (media: Media, id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', media, id, 'images'], queryFn: ({ signal }) => tmdb(`${media}/${id}/images`, undefined, signal), enabled: Boolean(id) }),
  recommendations: (media: Media, id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', media, id, 'recommendations'], queryFn: ({ signal }) => tmdb(`${media}/${id}/recommendations`, undefined, signal), enabled: Boolean(id) }),
  popularPeople: (page = 1, size = TMDB_PAGE_SIZE) =>
    queryOptions({ ...base, queryKey: ['tmdb', 'person', 'popular', page, size], queryFn: ({ signal }) => pagedPeople('person/popular', {}, page, size, signal), placeholderData: (prev) => prev }),
  searchPeople: (query: string, page = 1, size = TMDB_PAGE_SIZE) =>
    queryOptions({ ...base, staleTime: 1000 * 60 * 5, queryKey: ['tmdb', 'search', 'person', query.trim(), page, size], queryFn: ({ signal }) => pagedPeople('search/person', { query: query.trim() }, page, size, signal), enabled: Boolean(query.trim()), placeholderData: (prev) => prev }),
  person: (id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', 'person', id], queryFn: ({ signal }) => tmdb<PersonDetails>(`person/${id}`, undefined, signal), enabled: Boolean(id) }),
  personCredits: (id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', 'person', id, 'combined_credits'], queryFn: ({ signal }) => tmdb<CombinedCredits>(`person/${id}/combined_credits`, undefined, signal), enabled: Boolean(id) }),
  personExternalIds: (id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', 'person', id, 'external_ids'], queryFn: ({ signal }) => tmdb<ExternalIds>(`person/${id}/external_ids`, undefined, signal), enabled: Boolean(id) }),
  personSummary: (id: number) =>
    queryOptions({ ...base, queryKey: ['tmdb', 'person', id, 'summary'], queryFn: ({ signal }) => tmdb<PersonSummary>(`person/${id}/summary`, undefined, signal), enabled: Boolean(id) }),
  search: (query: string) =>
    queryOptions({ ...base, staleTime: 1000 * 60 * 5, queryKey: ['tmdb', 'search', query.trim()], queryFn: ({ signal }) => tmdb<SearchMultiResponse>('search/multi', { query: query.trim() }, signal), enabled: Boolean(query.trim()) }),
  awards: () =>
    queryOptions({ ...base, queryKey: ['awards'], queryFn: ({ signal }) => apiGet<{ results: AwardSummary[] }>('/api/awards', undefined, signal) }),
  award: (slug: string) =>
    queryOptions({ ...base, queryKey: ['awards', slug], queryFn: ({ signal }) => apiGet<AwardDetails>(`/api/awards/${slug}`, undefined, signal), enabled: Boolean(slug) }),
  events: (params: Params = {}) =>
    queryOptions({ ...base, staleTime: 1000 * 60 * 15, queryKey: ['events', params], queryFn: ({ signal }) => apiGet<EventsResponse>('/api/events', params, signal) }),
  event: (id: string) =>
    queryOptions({ ...base, queryKey: ['events', id], queryFn: ({ signal }) => apiGet<EventDetailsResponse>(`/api/events/${id}`, undefined, signal), enabled: Boolean(id) }),
};

/* ----------------------------------------
   Hooks (thin wrappers; names kept stable for pages)
----------------------------------------- */

export const useTrending = (media: Media, window: 'day' | 'week') => useQuery(q.trending(media, window));
export const usePopular = (media: Media) => useQuery(q.list(media, 'popular'));
export const useTopRated = (media: Media) => useQuery(q.list(media, 'top_rated'));
export const useNowPlaying = () => useQuery(q.list('movie', 'now_playing'));
export const useUpcoming = () => useQuery(q.list('movie', 'upcoming'));
export const useAiringToday = () => useQuery(q.list('tv', 'airing_today'));
export const useOnTheAir = () => useQuery(q.list('tv', 'on_the_air'));
export const useDiscover = (media: Media, params: Params = {}) => useQuery(q.discover(media, params));
export const useGenres = (media: Media = 'movie') => useQuery(q.genres(media));

export const useMovieDetails = (id: number) => useQuery(q.details('movie', id));
export const useTVDetails = (id: number) => useQuery(q.details('tv', id));
export const useMovieCredits = (id: number) => useQuery(q.credits('movie', id));
export const useTVCredits = (id: number) => useQuery(q.credits('tv', id));
export const useMovieVideos = (id: number) => useQuery(q.videos('movie', id));
export const useTVVideos = (id: number) => useQuery(q.videos('tv', id));
export const useMovieImages = (id: number) => useQuery(q.images('movie', id));
export const useTVImages = (id: number) => useQuery(q.images('tv', id));
export const useMovieRecommendations = (id: number) => useQuery(q.recommendations('movie', id));
export const useTVRecommendations = (id: number) => useQuery(q.recommendations('tv', id));

export const usePopularPeople = (page = 1, size?: number) => useQuery(q.popularPeople(page, size));
export const useSearchPeople = (query: string, page = 1, size?: number) => useQuery(q.searchPeople(query, page, size));
export const usePersonDetails = (id: number) => useQuery(q.person(id));
export const usePersonCombinedCredits = (id: number) => useQuery(q.personCredits(id));
export const usePersonExternalIds = (id: number) => useQuery(q.personExternalIds(id));
export const usePersonSummary = (id: number) => useQuery(q.personSummary(id));

export const useAwards = () => useQuery(q.awards());
export const useAwardDetails = (slug?: string) => useQuery(q.award(slug ?? ''));
export const useEvents = (params: Params = {}) => useQuery(q.events(params));
export const useEventDetails = (id?: string) => useQuery(q.event(id ?? ''));

export const useSearchMulti = (query: string) => useQuery(q.search(query));

