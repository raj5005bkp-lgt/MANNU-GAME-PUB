import { useEffect, useState } from 'react';
import {
  getFeaturedGame,
  getGameById,
  getUniqueGenres,
  hasStoredCatalogChanges,
  loadCatalog,
  resetCatalogChanges,
  saveGameToCatalog,
  type SaveGamePayload,
} from './data/catalog';
import type { GameEntry } from './types/game';
import { Header, type AppRoute } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { CatalogSection } from './components/CatalogSection';
import { SideloadGuideStrip } from './components/SideloadGuideStrip';
import { GameDetailsPage } from './components/GameDetailsPage';
import { AboutPage, ContactPage, PrivacyPage } from './components/StaticPages';
import { Footer } from './components/Footer';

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
  const [games, setGames] = useState<GameEntry[]>(() => loadCatalog());
  const [hasLocalChanges, setHasLocalChanges] = useState<boolean>(() =>
    hasStoredCatalogChanges()
  );
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(window.location.pathname, loadCatalog())
  );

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

  const handleSaveGame = (payload: SaveGamePayload): GameEntry => {
    const { games: nextGames, savedGame } = saveGameToCatalog(payload, games);
    setGames(nextGames);
    setHasLocalChanges(hasStoredCatalogChanges());
    return savedGame;
  };

  const handleResetCatalog = () => {
    const defaultGames = resetCatalogChanges();
    setGames(defaultGames);
    setHasLocalChanges(false);
    if (route.page === 'game' && !getGameById(defaultGames, route.id)) {
      navigate('/');
    }
  };

  const featuredGame = getFeaturedGame(games);
  const genres = getUniqueGenres(games);

  const activeGame =
    route.page === 'game' ? getGameById(games, route.id) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
      <Header currentRoute={route} onNavigate={navigate} />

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
        hasLocalChanges={hasLocalChanges}
        onSaveGame={handleSaveGame}
        onResetCatalog={handleResetCatalog}
        onNavigate={navigate}
      />
    </div>
  );
}
