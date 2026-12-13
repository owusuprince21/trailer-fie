import type { QueryClient } from '@tanstack/react-query';
import { q } from '@/lib/queries';

export const prefetchMovie = async (qc: QueryClient, id: number) => {
  await Promise.all([
    qc.prefetchQuery(q.details('movie', id)),
    qc.prefetchQuery(q.credits('movie', id)),
    qc.prefetchQuery(q.videos('movie', id)),
    qc.prefetchQuery(q.images('movie', id)),
    qc.prefetchQuery(q.recommendations('movie', id)),
  ]);
};

export const prefetchTV = async (qc: QueryClient, id: number) => {
  await Promise.all([
    qc.prefetchQuery(q.details('tv', id)),
    qc.prefetchQuery(q.credits('tv', id)),
    qc.prefetchQuery(q.videos('tv', id)),
    qc.prefetchQuery(q.images('tv', id)),
    qc.prefetchQuery(q.recommendations('tv', id)),
  ]);
};

export const prefetchPerson = async (qc: QueryClient, id: number) => {
  await Promise.all([
    qc.prefetchQuery(q.person(id)),
    qc.prefetchQuery(q.personCredits(id)),
    qc.prefetchQuery(q.personExternalIds(id)),
    qc.prefetchQuery(q.personSummary(id)),
  ]);
};

export const prefetchAward = (qc: QueryClient, slug: string) => qc.prefetchQuery(q.award(slug));
export const prefetchEvent = (qc: QueryClient, id: string) => qc.prefetchQuery(q.event(id));
