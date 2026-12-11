import type { GameEntry } from '../types/game';
import type { SaveGamePayload } from '../data/catalog';
import { AdminPortal } from './AdminPortal';

interface FooterProps {
  games: GameEntry[];
  hasChanges: boolean;
  hasLocalPending: boolean;
  onSaveGame: (
    payload: SaveGamePayload,
    options?: { allowLocalFallback?: boolean }
  ) => Promise<{ savedGame: GameEntry; syncedToCloud: boolean }>;
  onSyncLocalPending: () => Promise<number>;
  onResetCatalog: () => Promise<void>;
  onNavigate: (path: string) => void;
}

export function Footer({
  games,
  hasChanges,
  hasLocalPending,
  onSaveGame,
  onSyncLocalPending,
  onResetCatalog,
  onNavigate,
}: FooterProps) {
  const handleNav = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] mt-12 sm:mt-16 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
          >
            Mannu Games
          </a>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md">
            Handcrafted indie Android games distributed directly as verified APK builds.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-3">
          <nav
            className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
            aria-label="Footer navigation"
          >
            <a
              href="/about"
              onClick={(e) => handleNav(e, '/about')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="/contact"
              onClick={(e) => handleNav(e, '/contact')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
            <a
              href="/privacy"
              onClick={(e) => handleNav(e, '/privacy')}
              className="hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Privacy Policy
            </a>
          </nav>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            &copy; {new Date().getFullYear()} Mannu Games. All rights reserved.
          </p>
        </div>
      </div>

      <AdminPortal
        games={games}
        hasChanges={hasChanges}
        hasLocalPending={hasLocalPending}
        onSaveGame={onSaveGame}
        onSyncLocalPending={onSyncLocalPending}
        onResetCatalog={onResetCatalog}
      />
    </footer>
  );
}
