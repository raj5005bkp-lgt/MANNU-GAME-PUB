import { ChevronRight } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { GameArtwork } from './GameArtwork';
import { InstallAction } from './InstallAction';

interface GameCardProps {
  game: GameEntry;
  onSelectGame: (id: string) => void;
}

export function GameCard({ game, onSelectGame }: GameCardProps) {
  const handleNavigate = (event: React.MouseEvent) => {
    event.preventDefault();
    onSelectGame(game.id);
  };

  return (
    <article
      onClick={() => onSelectGame(game.id)}
      className="group bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:hover:border-slate-700 cursor-pointer min-w-0"
    >
      <div>
        {/* 16:9 Illustrated Cover */}
        <a
          href={`/games/${game.id}`}
          onClick={handleNavigate}
          className="block aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
          tabIndex={0}
        >
          <GameArtwork
            src={game.banner}
            alt={`${game.name} cover artwork`}
            title={game.name}
            accentColor={game.accentColor}
            variant="banner"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </a>

        {/* Card Content */}
        <div className="p-5 sm:p-6 space-y-3.5">
          <div className="flex items-start gap-3.5">
            <div className="w-14 h-14 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800">
              <GameArtwork
                src={game.icon}
                alt={`${game.name} app icon`}
                title={game.name}
                accentColor={game.accentColor}
                variant="icon"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <a
                href={`/games/${game.id}`}
                onClick={handleNavigate}
                className="block font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-snug"
              >
                {game.name}
              </a>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {game.genre} <span aria-hidden="true">&middot;</span> v{game.version}{' '}
                <span aria-hidden="true">&middot;</span> {game.fileSize}
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {game.shortDescription}
          </p>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <InstallAction game={game} layout="compact" />

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
          <span className="font-mono tabular-nums">{game.minAndroid}</span>
          <a
            href={`/games/${game.id}`}
            onClick={handleNavigate}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Game details</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
