import { useEffect, useState } from 'react';
import {
  getFeaturedGame,
  getGameById,
  getUniqueGenres,
  hasStoredCatalogChanges,
  loadCatalog,
  resetCatalogChanges,
  resetCloudCatalog,
  saveGameToCatalog,
  saveGameToCloud,
  subscribeToCloudCatalog,
  syncLocalEditsToCloud,
  type SaveGamePayload,
} from './data/catalog';
import { ADMIN_EMAIL, auth } from './firebase';
import type { GameEntry } from './types/game';
import { Header, type AppRoute } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { CatalogSection } from './components/CatalogSection';
import { SideloadGuideStrip } from './components/SideloadGuideStrip';
import { GameDetailsPage } from './components/GameDetailsPage';
import { AboutPage, ContactPage, PrivacyPage } from './components/StaticPages';
import { Footer } from './components/Footer';
import { WelcomeIntro } from './components/WelcomeIntro';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'mannu_games_theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'light';
}

function parseRoute(pathname: string, games: GameEntry[]): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/privacy') return { page: 'privacy' };

  if (clean.startsWith('/games/')) {
    const id = decodeURIComponent(clean.slice('/games/'.length));
    if (getGameById(games, id)) {
      return { page: 'game', id };
    }
  }

  return { page: 'home' };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [games, setGames] = useState<GameEntry[]>(() => loadCatalog());
  const [hasCloudOverrides, setHasCloudOverrides] = useState(false);
  const [hasLocalPending, setHasLocalPending] = useState<boolean>(() =>
    hasStoredCatalogChanges()
  );
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(window.location.pathname, loadCatalog())
  );

  useEffect(() => {
    const unsubscribe = subscribeToCloudCatalog((nextGames, hasCloudDocs) => {
      setGames(nextGames);
      setHasCloudOverrides(hasCloudDocs);
      setHasLocalPending(hasStoredCatalogChanges());
      if (window.location.pathname.startsWith('/games/')) {
        setRoute(parseRoute(window.location.pathname, nextGames));
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors.
    }
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute(window.location.pathname, games));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [games]);

  useEffect(() => {
    if (route.page === 'game') {
      const game = getGameById(games, route.id);
      if (game) {
        document.title = `${game.name} — Mannu Games`;
        return;
      }
    } else if (route.page === 'about') {
      document.title = 'About — Mannu Games';
      return;
    } else if (route.page === 'contact') {
      document.title = 'Contact — Mannu Games';
      return;
    } else if (route.page === 'privacy') {
      document.title = 'Privacy Policy — Mannu Games';
      return;
    }
    document.title = 'Mannu Games — Handcrafted Android Games & Direct APK Store';
  }, [route, games]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navigate = (path: string) => {
    const nextRoute = parseRoute(path, games);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToGame = (id: string) => {
    navigate(`/games/${encodeURIComponent(id)}`);
  };

  const handleSaveGame = async (
    payload: SaveGamePayload,
    options?: { allowLocalFallback?: boolean }
  ): Promise<{ savedGame: GameEntry; syncedToCloud: boolean }> => {
    const currentUser = auth.currentUser;
    const isVerifiedAdmin = Boolean(
      currentUser &&
        currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
        currentUser.emailVerified
    );

    if (isVerifiedAdmin) {
      const savedGame = await saveGameToCloud(payload, games);
      setHasLocalPending(hasStoredCatalogChanges());
      return { savedGame, syncedToCloud: true };
    }

    if (options?.allowLocalFallback) {
      const { games: nextGames, savedGame } = saveGameToCatalog(payload, games);
      setGames(nextGames);
      setHasLocalPending(hasStoredCatalogChanges());
      return { savedGame, syncedToCloud: false };
    }

    throw new Error('Admin Google account sign-in is required to sync across devices.');
  };

  const handleSyncLocalPending = async (): Promise<number> => {
    const count = await syncLocalEditsToCloud(games);
    setHasLocalPending(hasStoredCatalogChanges());
    return count;
  };

  const handleResetCatalog = async (): Promise<void> => {
    const currentUser = auth.currentUser;
    const isVerifiedAdmin = Boolean(
      currentUser &&
        currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
        currentUser.emailVerified
    );

    if (isVerifiedAdmin) {
      await resetCloudCatalog();
    }
    const defaultGames = resetCatalogChanges();
    setGames(defaultGames);
    setHasCloudOverrides(false);
    setHasLocalPending(false);
    if (route.page === 'game' && !getGameById(defaultGames, route.id)) {
      navigate('/');
    }
  };

  const featuredGame = getFeaturedGame(games);
  const genres = getUniqueGenres(games);

  const activeGame =
    route.page === 'game' ? getGameById(games, route.id) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200 overflow-x-hidden">
      <WelcomeIntro />
      <Header
        currentRoute={route}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />

      <div className="flex-1">
        {route.page === 'home' && (
          <main>
            <HeroShowcase game={featuredGame} onSelectGame={navigateToGame} />
            <CatalogSection
              games={games}
              genres={genres}
              onSelectGame={navigateToGame}
            />
            <SideloadGuideStrip />
          </main>
        )}

        {route.page === 'game' && activeGame && (
          <GameDetailsPage
            game={activeGame}
            otherGames={games.filter((g) => g.id !== activeGame.id)}
            onBackHome={() => navigate('/')}
            onSelectGame={navigateToGame}
          />
        )}

        {route.page === 'about' && <AboutPage onBackHome={() => navigate('/')} />}
        {route.page === 'contact' && (
          <ContactPage onBackHome={() => navigate('/')} />
        )}
        {route.page === 'privacy' && (
          <PrivacyPage onBackHome={() => navigate('/')} />
        )}
      </div>

      <Footer
        games={games}
        hasChanges={hasCloudOverrides || hasLocalPending}
        hasLocalPending={hasLocalPending}
        onSaveGame={handleSaveGame}
        onSyncLocalPending={handleSyncLocalPending}
        onResetCatalog={handleResetCatalog}
        onNavigate={navigate}
      />
    </div>
  );
}
