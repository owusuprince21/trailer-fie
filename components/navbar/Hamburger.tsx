import { cn } from '@/lib/utils';

const BAR = 'absolute block h-0.5 w-6 transform rounded-full bg-white transition-all duration-300';

export function Hamburger({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      className="relative inline-flex h-10 w-10 items-center justify-center md:hidden"
      aria-label="Toggle menu"
      aria-expanded={open}
      onClick={onToggle}
    >
      <span className={cn(BAR, open ? 'translate-y-0 rotate-45' : '-translate-y-2 rotate-0')} />
      <span className={cn(BAR, open ? 'opacity-0' : 'opacity-100')} />
      <span className={cn(BAR, open ? 'translate-y-0 -rotate-45' : 'translate-y-2 rotate-0')} />
    </button>
  );
}
