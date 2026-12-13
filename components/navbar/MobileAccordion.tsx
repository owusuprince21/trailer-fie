'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSmartPrefetch } from './use-smart-prefetch';
import type { NavItem } from './nav-data';

export function MobileAccordion({
  label,
  open,
  onToggle,
  items,
  onItemClick,
  scrollable = false,
  maxHeightClass = 'max-h-[60vh]',
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  items: NavItem[];
  onItemClick?: () => void;
  /** enable internal scrolling only for long lists */
  scrollable?: boolean;
  maxHeightClass?: string;
}) {
  const prefetch = useSmartPrefetch();

  useEffect(() => {
    if (open) items.forEach((it) => prefetch(it.href));
  }, [open, items, prefetch]);

  return (
    <div className="mb-1 rounded-xl">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-white/5"
        aria-expanded={open}
      >
        <span>{label}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', open ? 'rotate-180' : '')} />
      </button>

      {open && (
        <ul className={cn('mt-1 flex flex-col gap-1 rounded-lg bg-white/5 p-1', scrollable && `${maxHeightClass} overflow-y-auto`)}>
          {items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                prefetch
                onMouseEnter={() => prefetch(it.href)}
                onFocus={() => prefetch(it.href)}
                onClick={() => onItemClick?.()}
                className="block rounded-md px-3 py-2 text-sm hover:bg-white/10"
              >
                {it.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
