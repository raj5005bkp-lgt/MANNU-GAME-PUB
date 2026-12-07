import type { GameEntry } from '../types/game';
import type { SaveGamePayload } from '../data/catalog';
import { AdminPortal } from './AdminPortal';

interface FooterProps {
  games: GameEntry[];
  hasLocalChanges: boolean;
  onSaveGame: (payload: SaveGamePayload) => GameEntry;
  onResetCatalog: () => void;
  onNavigate: (path: string) => void;
}

export function Footer({
  games,
  hasLocalChanges,
  onSaveGame,
  onResetCatalog,
  onNavigate,
}: FooterProps) {
  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-white mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className="font-display text-lg font-bold tracking-tight text-slate-900"
          >
            Mannu Games
          </a>
          <p className="text-sm text-slate-600 max-w-md">
            Handcrafted indie Android games distributed directly as verified APK builds.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-3">
          <nav className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600" aria-label="Footer navigation">
            <a
              href="/about"
              onClick={(e) => handleNav(e, '/about')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="/contact"
              onClick={(e) => handleNav(e, '/contact')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleNav(e, '/privacy')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Privacy Policy
            </a>
          </nav>
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Mannu Games. All rights reserved.
          </p>
        </div>
      </div>

      <AdminPortal
        games={games}
        hasLocalChanges={hasLocalChanges}
        onSaveGame={onSaveGame}
        onResetCatalog={onResetCatalog}
      />
    </footer>
  );
}
