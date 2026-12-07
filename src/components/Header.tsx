import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../App';
import { ArrowRevealButton } from './ArrowRevealButton';
import { DonationModal } from './DonationModal';

export type AppRoute =
  | { page: 'home' }
  | { page: 'game'; id: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'privacy' };

interface HeaderProps {
  currentRoute: AppRoute;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

export function Header({
  currentRoute,
  theme,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const handleBrowseGames = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    if (currentRoute.page !== 'home') {
      onNavigate('/');
      setTimeout(() => {
        document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('games')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${
      active
        ? 'text-slate-900 dark:text-white underline'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
    }`;

  return (
    <>
      <header className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 transition-colors duration-200">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="font-display text-base sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
          >
            Mannu Games
          </a>

          {/* Zone 2: Concise single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            <a
              href="/#games"
              onClick={handleBrowseGames}
              className={navLinkClass(currentRoute.page === 'home')}
            >
              Games
            </a>
            <a
              href="/about"
              onClick={(e) => handleLinkClick(e, '/about')}
              className={navLinkClass(currentRoute.page === 'about')}
            >
              About
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className={navLinkClass(currentRoute.page === 'contact')}
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleLinkClick(e, '/privacy')}
              className={navLinkClass(currentRoute.page === 'privacy')}
            >
              Privacy Policy
            </a>
          </nav>

          {/* Zone 3: Donation ArrowRevealButton + theme toggle + primary action / mobile menu */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <ArrowRevealButton
              label="DONATION"
              ariaLabel="Open donation checkout"
              onClick={() => {
                setMobileMenuOpen(false);
                setDonationOpen(true);
              }}
              padding="4px 12px 4px 5px"
              gap={7}
              minHeight={36}
              colors={{
                fill: '#FFFFFF',
                textColor: '#000000',
              }}
              border={{
                borderColor:
                  theme === 'dark' ? 'rgba(255, 255, 255, 0.25)' : '#CBD5E1',
                borderStyle: 'solid',
                borderWidth: 1.5,
              }}
              font={{
                fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
                fontSize: 11,
                fontWeight: 900,
                lineHeight: '1.2em',
                letterSpacing: '0.02em',
                textAlign: 'left',
              }}
              icon={{
                side: 'left',
                size: 14,
                type: 'symbol',
                color: '#000000',
                image: '',
                symbol: '→',
                padding: 6,
                rounded: 100,
                restAngle: 0,
                background: '#F7FF00',
                hoverAngle: 0,
              }}
              transition={{
                ease: [0.44, 0, 0.56, 1],
                type: 'tween',
                delay: 0,
                duration: 0.46,
              }}
            />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Day mode' : 'Switch to Night mode'}
              title={theme === 'dark' ? 'Day mode' : 'Night mode'}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] px-2 sm:px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden lg:inline text-xs font-semibold">
                {theme === 'dark' ? 'Day' : 'Night'}
              </span>
            </button>

            <a
              href="/#games"
              onClick={handleBrowseGames}
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Browse APKs
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-3 space-y-1.5"
            aria-label="Mobile navigation"
          >
            <a
              href="/#games"
              onClick={handleBrowseGames}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Games
            </a>
            <a
              href="/about"
              onClick={(e) => handleLinkClick(e, '/about')}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              About
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleLinkClick(e, '/privacy')}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Privacy Policy
            </a>
            <div className="pt-1.5">
              <a
                href="/#games"
                onClick={handleBrowseGames}
                className="flex items-center justify-center min-h-[44px] px-4 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                Browse APKs
              </a>
            </div>
          </nav>
        )}
      </header>

      <DonationModal
        isOpen={donationOpen}
        onClose={() => setDonationOpen(false)}
      />
    </>
  );
}
