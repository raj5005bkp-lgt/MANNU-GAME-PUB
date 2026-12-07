import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { GameCard } from './GameCard';

interface CatalogSectionProps {
  games: GameEntry[];
  genres: string[];
  onSelectGame: (id: string) => void;
}

export function CatalogSection({ games, genres, onSelectGame }: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All Games');

  const filteredGames = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return games.filter((game) => {
      const matchesGenre =
        selectedGenre === 'All Games' || game.genre === selectedGenre;
      const matchesName =
        normalizedQuery.length === 0 ||
        game.name.toLowerCase().includes(normalizedQuery);
      return matchesGenre && matchesName;
    });
  }, [games, searchQuery, selectedGenre]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedGenre('All Games');
  };

  return (
    <section id="games" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Section Header + Search / Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Android Game Catalogue
          </h2>
          <p className="text-sm text-slate-600">
            Select any title to read details or install its verified APK directly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {/* Search input by game name */}
          <div className="relative flex-1 sm:w-72">
            <label htmlFor="game-search-input" className="sr-only">
              Search games by name
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="game-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games by name..."
              className="w-full min-h-[44px] pl-10 pr-9 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-shadow"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Genre segmented tabs */}
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="Filter games by genre"
          >
            {genres.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results count summary */}
      <div className="mb-6 flex items-center justify-between text-xs text-slate-500 tabular-nums">
        <span>
          Showing {filteredGames.length} of {games.length}{' '}
          {games.length === 1 ? 'game' : 'games'}
        </span>
        {(searchQuery.trim() !== '' || selectedGenre !== 'All Games') && (
          <button
            type="button"
            onClick={handleReset}
            className="font-semibold text-blue-700 hover:underline underline-offset-4 cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Game Grid or Empty State */}
      {filteredGames.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} onSelectGame={onSelectGame} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-bold text-slate-900">
            No games matched &ldquo;{searchQuery.trim()}&rdquo;
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try another game title or clear your genre filter to view the complete Mannu Games catalogue.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Show all games
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
