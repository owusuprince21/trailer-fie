'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { completeAuthRedirect, getAuthClient } from '@/lib/firebase';

/** Subscribes to Firebase auth. `ready` flips true once the first auth state is known. */
export function useAuthGuard() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let unsub = () => {};
    let cancelled = false;
    (async () => {
      await completeAuthRedirect().catch(() => {});
      if (cancelled) return;
      unsub = onAuthStateChanged(getAuthClient(), (u) => {
        setUser(u);
        setReady(true);
      });
    })();
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  return { ready, user };
}
