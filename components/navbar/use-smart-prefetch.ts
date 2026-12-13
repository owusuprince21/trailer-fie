'use client';

import { useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

/** Prefetch a route once, during idle time. */
export function useSmartPrefetch() {
  const router = useRouter();
  const cacheRef = useRef<Set<string>>(new Set());
  return useCallback(
    (href: string) => {
      if (!href || cacheRef.current.has(href)) return;
      cacheRef.current.add(href);
      const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
      if (typeof idle === 'function') idle(() => router.prefetch(href));
      else setTimeout(() => router.prefetch(href), 0);
    },
    [router]
  );
}
