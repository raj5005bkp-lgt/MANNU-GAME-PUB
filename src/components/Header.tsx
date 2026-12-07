import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type AppRoute =
  | { page: 'home' }
  | { page: 'game'; id: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'privacy' };

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (path: string) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
      active ? 'text-slate-900 underline' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded"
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

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/#games"
            onClick={handleBrowseGames}
            className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Browse APKs
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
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
          className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2"
          aria-label="Mobile navigation"
        >
          <a
            href="/#games"
            onClick={handleBrowseGames}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Games
          </a>
          <a
            href="/about"
            onClick={(e) => handleLinkClick(e, '/about')}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            About
          </a>
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Contact
          </a>
          <a
            href="/privacy"
            onClick={(e) => handleLinkClick(e, '/privacy')}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
          >
            Privacy Policy
          </a>
        </nav>
      )}
    </header>
  );
}
