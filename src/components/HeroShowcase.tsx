import { ArrowRight } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { GameArtwork } from './GameArtwork';
import { InstallAction } from './InstallAction';

interface HeroShowcaseProps {
  game: GameEntry;
  onSelectGame: (id: string) => void;
}

export function HeroShowcase({ game, onSelectGame }: HeroShowcaseProps) {
  return (
    <section className="bg-white dark:bg-[#111827] border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-7 lg:gap-12">
          {/* Left column: Editorial Spotlight */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-4 sm:space-y-5 min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
              Featured Release <span aria-hidden="true">&middot;</span> Direct Android APK
            </p>

            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 shadow-xs bg-slate-100 dark:bg-slate-800">
                <GameArtwork
                  src={game.icon}
                  alt={`${game.name} icon`}
                  title={game.name}
                  accentColor={game.accentColor}
                  variant="icon"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12] [text-wrap:balance]">
                  {game.name}
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {game.shortDescription}
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              <span>{game.genre}</span>
              <span aria-hidden="true">&middot;</span>
              <span>v{game.version}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{game.fileSize}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{game.minAndroid}</span>
            </div>

            <div className="pt-1 space-y-3 max-w-md w-full">
              <InstallAction game={game} layout="expanded" />

              <div>
                <a
                  href={`/games/${game.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectGame(game.id);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition-colors py-1.5"
                >
                  <span>View full game details</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Full-bleed 16:9 illustration */}
          <div className="lg:col-span-7 flex min-w-0">
            <a
              href={`/games/${game.id}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectGame(game.id);
              }}
              className="group relative block w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              aria-label={`Open ${game.name} details`}
            >
              <div className="aspect-[16/9] lg:aspect-auto lg:h-full w-full">
                <GameArtwork
                  src={game.banner}
                  alt={`${game.name} key illustration`}
                  title={game.name}
                  accentColor={game.accentColor}
                  variant="banner"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-4 sm:p-6 flex items-end justify-between gap-3 sm:gap-4">
                <p className="text-xs sm:text-sm font-medium text-white/95 max-w-md line-clamp-2">
                  {game.tagline}
                </p>
                <span className="text-xs font-semibold text-white bg-slate-900/80 backdrop-blur-xs px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0">
                  Explore Game
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
