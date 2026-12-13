'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSmartPrefetch } from './use-smart-prefetch';

export function useNavSearch() {
  const router = useRouter();
  const prefetch = useSmartPrefetch();
  const [query, setQuery] = useState('');

  // Prefetch the search route while typing (debounced)
  useEffect(() => {
    const q = query.trim();
    if (!q) return;
    const t = setTimeout(() => prefetch(`/search?q=${encodeURIComponent(q)}`), 250);
    return () => clearTimeout(t);
  }, [query, prefetch]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return { query, setQuery, submit };
}

export type NavSearch = ReturnType<typeof useNavSearch>;
