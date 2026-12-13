'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSmartPrefetch } from './use-smart-prefetch';
import type { NavItem } from './nav-data';

export function HoverDropdown({
  label,
  items,
  scrollable,
}: {
  label: string;
  items: NavItem[];
  scrollable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const prefetch = useSmartPrefetch();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const warmup = () => items.forEach((it) => prefetch(it.href));

  const openMenu = () => {
    if (!open) warmup();
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const scheduleClose = (delay = 220) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setOpen(false);
      closeTimer.current = null;
    }, delay);
  };

  // Toggle on click (for users who prefer click over hover)
  const onTriggerClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    e.preventDefault();
    if (open) scheduleClose(0);
    else openMenu();
  };

  // Outside click closes
  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, []);

  // Close when keyboard focus leaves
  const handleBlur: React.FocusEventHandler<HTMLDivElement> = (e) => {
    const next = e.relatedTarget as Node | null;
    if (!ref.current?.contains(next)) scheduleClose(0);
  };

  // Open with Enter/Space/ArrowDown and move focus into the menu
  const handleTriggerKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      openMenu();
      requestAnimationFrame(() => {
        ref.current?.querySelector<HTMLAnchorElement>('a[data-menuitem]')?.focus();
      });
    }
  };

  // Arrow navigation inside the menu
  const handleMenuKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    const els = Array.from(ref.current?.querySelectorAll<HTMLAnchorElement>('a[data-menuitem]') ?? []);
    const idx = els.findIndex((el) => el === document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      els[(idx + 1) % els.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      els[(idx - 1 + els.length) % els.length]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      scheduleClose(0);
      ref.current?.querySelector<HTMLButtonElement>('button[data-trigger]')?.focus();
    }
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={openMenu}
      onFocus={openMenu}
      onMouseLeave={() => scheduleClose(220)}
      onBlur={handleBlur}
    >
      <button
        data-trigger
        className="flex items-center gap-1 text-sm font-medium text-gray-100 transition-colors hover:text-sky-300 focus:outline-hidden focus:text-sky-300"
        aria-haspopup="menu"
        aria-expanded={open}
        onKeyDown={handleTriggerKeyDown}
        onClick={onTriggerClick}
      >
        <span>{label}</span>
        <ChevronDown className={cn('h-4 w-4 opacity-80 transition-transform', open ? '-rotate-180' : 'rotate-0')} />
      </button>

      <div
        className={cn(
          'absolute left-0 top-full z-50 mt-3 w-56 rounded-2xl border border-white/10 bg-neutral-900/90 p-2',
          'backdrop-blur-xl shadow-2xl transition',
          scrollable && 'max-h-[60vh] overflow-y-auto overscroll-contain pr-1',
          open ? 'visible opacity-100' : 'invisible opacity-0'
        )}
        role="menu"
        aria-label={label}
        onKeyDown={handleMenuKeyDown}
        onMouseEnter={openMenu}
        onMouseLeave={() => scheduleClose(220)}
      >
        {/* Hover bridge between trigger and panel */}
        <div className="absolute -top-3 left-0 right-0 h-3" aria-hidden />
        <ul className="flex flex-col">
          {items.map((it) => (
            <li key={it.href}>
              <Link
                href={it.href}
                prefetch
                onMouseEnter={() => prefetch(it.href)}
                onFocus={() => prefetch(it.href)}
                role="menuitem"
                data-menuitem
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm text-gray-100 hover:bg-white/5 focus:bg-white/10 focus:outline-hidden"
                onClick={() => scheduleClose(0)}
              >
                <span>{it.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
