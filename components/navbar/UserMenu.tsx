'use client';

import Link from 'next/link';
import { User } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSmartPrefetch } from './use-smart-prefetch';
import { PROFILE_LINKS } from './nav-data';

export function UserAvatar({ user, className }: { user: FirebaseUser; className: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} referrerPolicy="no-referrer" />
      <AvatarFallback className="bg-white/10 text-white">
        <User className="h-1/2 w-1/2" />
      </AvatarFallback>
    </Avatar>
  );
}

/** Desktop avatar dropdown */
export function UserMenu({ user, onSignOut }: { user: FirebaseUser; onSignOut: () => void }) {
  const prefetch = useSmartPrefetch();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-9 w-9 rounded-full">
          <UserAvatar user={user} className="h-9 w-9 ring-1 ring-white/20" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56 bg-neutral-900/95 text-white backdrop-blur-xl border-white/10" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        {PROFILE_LINKS.map((l) => (
          <DropdownMenuItem key={l.href} asChild>
            <Link href={l.href} prefetch onMouseEnter={() => prefetch(l.href)}>
              {l.label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem onClick={onSignOut}>Logout</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
