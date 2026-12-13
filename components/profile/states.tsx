'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { signInWithGoogle } from '@/lib/firebase';
import { Button } from '@/components/ui/button';

export function ProfileLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
      <div className="mb-6 h-8 w-44 animate-pulse rounded bg-white/10" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-2/3 animate-pulse rounded-xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}

export function SignInCard({ icon, title, message }: { icon: ReactNode; title: string; message: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-white/90 [&>svg]:h-7 [&>svg]:w-7">
          {icon}
        </div>
        <h1 className="text-xl font-bold text-white">{title}</h1>
        <p className="mt-2 text-white/70">{message}</p>
        <div className="mt-6">
          <Button variant="brand" onClick={() => signInWithGoogle()}>
            Continue with Google
          </Button>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  icon,
  title,
  count,
  children,
}: {
  icon: ReactNode;
  title: string;
  count?: number;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
        {icon}
        {title}
        {typeof count === 'number' && (
          <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 text-xs font-medium text-white/80">{count}</span>
        )}
      </h1>
      <div className="flex items-center gap-2">
        {children}
        <Button asChild variant="glass">
          <Link href="/profile">Back to profile</Link>
        </Button>
      </div>
    </header>
  );
}

export function EmptyBox({ label, hint, action }: { label: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center">
      <p className="text-white/90">{label}</p>
      {hint && <p className="mt-1 text-sm text-white/60">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
