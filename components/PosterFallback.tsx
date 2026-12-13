import { Film } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Shown when a movie or TV poster is missing: a film icon on a dark tile. */
export function PosterFallback({ className, iconClassName }: { className?: string; iconClassName?: string }) {
  return (
    <div
      role="img"
      aria-label="No poster available"
      className={cn(
        'flex h-full w-full items-center justify-center bg-linear-to-b from-slate-700/60 to-slate-900 text-slate-400',
        className
      )}
    >
      <Film className={cn('h-1/4 w-1/4 min-h-6 min-w-6 max-h-16 max-w-16', iconClassName)} strokeWidth={1.4} />
    </div>
  );
}
