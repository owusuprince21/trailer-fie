'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
      <p className="mt-2 text-gray-400">
        {error.message || 'An unexpected error occurred while loading this page.'}
      </p>
      <div className="mt-8 flex gap-3">
        <Button variant="brand" onClick={reset}>
          Try again
        </Button>
        <Button variant="glass" onClick={() => router.push('/')}>
          Go home
        </Button>
      </div>
    </main>
  );
}
