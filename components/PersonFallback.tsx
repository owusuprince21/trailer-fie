import { User } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Shown wherever a person has no profile photo: a neutral user icon on a dark tile.
 *  Fills its (relatively positioned) parent, so it works for round avatars and portrait cards. */
export function PersonFallback({ className, iconClassName }: { className?: string; iconClassName?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'absolute inset-0 flex items-center justify-center bg-linear-to-b from-slate-700/60 to-slate-900 text-slate-400',
        className
      )}
    >
      <User className={cn('h-1/2 w-1/2 max-h-24 max-w-24', iconClassName)} strokeWidth={1.4} />
    </div>
  );
}
