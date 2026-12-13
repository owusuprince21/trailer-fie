'use client';

import Image from 'next/image';
import { Film, Search } from 'lucide-react';
import { PersonFallback } from '@/components/PersonFallback';
import { cn } from '@/lib/utils';
import type { SearchSuggest } from './use-search-suggest';

export function SuggestionList({ s, id, className }: { s: SearchSuggest; id: string; className?: string }) {
  if (!s.open) return null;
  const empty = s.settled && s.items.length === 0;

  return (
    <div
      className={cn(
        'absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d14]/95 text-left shadow-2xl backdrop-blur-xl',
        className
      )}
    >
      <ul id={id} role="listbox" aria-label="Search suggestions">
        {s.items.map((item, i) => (
          <li key={item.key} role="option" aria-selected={i === s.active}>
            <button
              type="button"
              // mousedown keeps focus in the input so the list does not close before the click lands
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => s.select(item)}
              onMouseEnter={() => s.setActive(i)}
              className={cn(
                'flex w-full items-center gap-3 px-3 py-2 text-left transition-colors',
                i === s.active ? 'bg-white/10' : 'hover:bg-white/5'
              )}
            >
              <span className="relative h-12 w-8 shrink-0 overflow-hidden rounded bg-white/5">
                {item.image ? (
                  <Image src={item.image} alt="" fill sizes="32px" className="object-cover" />
                ) : item.person ? (
                  <PersonFallback />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-slate-500">
                    <Film className="h-4 w-4" />
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-white">{item.title}</span>
                <span className="block truncate text-xs text-gray-400">{item.subtitle}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {empty && <p className="px-4 py-3 text-sm text-gray-400">No matches for “{s.query.trim()}”</p>}
      {!empty && s.items.length === 0 && <p className="px-4 py-3 text-sm text-gray-400">Searching…</p>}

      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={s.seeAll}
        className="flex w-full items-center gap-2 border-t border-white/10 px-4 py-2.5 text-left text-sm text-sky-300 hover:bg-white/5"
      >
        <Search className="h-4 w-4" />
        See all results for “{s.query.trim()}”
      </button>
    </div>
  );
}
