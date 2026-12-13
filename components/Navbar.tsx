'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGenres } from '@/lib/queries';
import { Hamburger } from './navbar/Hamburger';
import { HoverDropdown } from './navbar/HoverDropdown';
import { MobileMenu, type MobileDropdownKey } from './navbar/MobileMenu';
import { SearchForm } from './navbar/SearchForm';
import { UserMenu } from './navbar/UserMenu';
import { MOVIE_ITEMS, PRIMARY_LINKS, TV_ITEMS, type NavItem } from './navbar/nav-data';
import { useNavAuth } from './navbar/use-nav-auth';
import { useSmartPrefetch } from './navbar/use-smart-prefetch';

export default function Navbar() {
  const auth = useNavAuth();
  const prefetch = useSmartPrefetch();
  const { user, authReady, signingIn } = auth;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMobileDropdown, setOpenMobileDropdown] = useState<MobileDropdownKey>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [heroSearchVisible, setHeroSearchVisible] = useState(false);
  const pathname = usePathname();

  const { data: genreData, isLoading: genresLoading } = useGenres();
  const genreItems = useMemo<NavItem[]>(
    () =>
      (genreData?.genres ?? []).map((g) => ({
        label: g.name,
        href: `/movies/genre/${g.id}?name=${encodeURIComponent(g.name)}`,
      })),
    [genreData]
  );

  useEffect(() => setMounted(true), []);

  // Lock page scroll when the mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  // The home hero has its own big search box: hide the navbar search while that one is on screen
  useEffect(() => {
    const el = document.querySelector('[data-hero-search]');
    if (!el) {
      setHeroSearchVisible(false);
      return;
    }
    // -80px top margin: the box counts as "gone" once it slides under the fixed navbar
    const io = new IntersectionObserver(([entry]) => setHeroSearchVisible(entry.isIntersecting), {
      rootMargin: '-80px 0px 0px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  // Glass navbar after slight scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 2);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const categoryLabel = genresLoading ? 'Movie Category…' : 'Movie Category';

  return (
    <nav
      className={cn(
        'fixed inset-x-0 top-0 isolate z-2147483647 transition-colors duration-300',
        scrolled || mobileMenuOpen
          ? 'bg-neutral-900/55 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.25)]'
          : 'bg-transparent'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            prefetch
            onMouseEnter={() => prefetch('/')}
            onFocus={() => prefetch('/')}
            className={cn(
              'whitespace-nowrap text-xl sm:text-2xl font-extrabold tracking-wide',
              'bg-linear-to-r from-sky-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent',
              'drop-shadow-[0_1px_8px_rgba(99,102,241,0.35)]'
            )}
            aria-label="Go to homepage"
          >
            TRAILER FIE
          </Link>

          <div className="hidden items-center gap-5 whitespace-nowrap xl:gap-8 lg:flex">
            <HoverDropdown label="Movies" items={MOVIE_ITEMS} />
            <HoverDropdown label="TV Series" items={TV_ITEMS} />
            <HoverDropdown label={categoryLabel} items={genreItems} scrollable />
            {PRIMARY_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                prefetch
                onMouseEnter={() => prefetch(l.href)}
                onFocus={() => prefetch(l.href)}
                className="text-sm font-medium text-gray-100 transition-colors hover:text-sky-300"
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <SearchForm variant="desktop" hidden={heroSearchVisible} />

            {/* Gate on authReady to prevent a Sign Up flash */}
            {authReady && user ? (
              <UserMenu user={user} onSignOut={auth.signOut} />
            ) : (
              authReady && (
                <>
                  <Button onClick={auth.signInDesktop} disabled={signingIn} variant="brand" className="hidden sm:inline-flex">
                    {signingIn ? 'Signing in…' : 'Sign Up'}
                  </Button>
                  <Button onClick={auth.signInMobile} disabled={signingIn} variant="brand" className="sm:hidden" size="sm">
                    {signingIn ? 'Signing in…' : 'Sign Up'}
                  </Button>
                </>
              )
            )}

            <Hamburger
              open={mobileMenuOpen}
              onToggle={() => {
                setMobileMenuOpen((v) => !v);
                setOpenMobileDropdown(null);
              }}
            />
          </div>
        </div>
      </div>

      {mounted && mobileMenuOpen && (
        <MobileMenu
          auth={auth}
          genreItems={genreItems}
          genresLoading={genresLoading}
          openDropdown={openMobileDropdown}
          setOpenDropdown={setOpenMobileDropdown}
          onClose={() => setMobileMenuOpen(false)}
        />
      )}
    </nav>
  );
}
