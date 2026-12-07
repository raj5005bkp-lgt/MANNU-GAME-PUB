import { ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { GameArtwork } from './GameArtwork';
import { InstallAction } from './InstallAction';

interface GameDetailsPageProps {
  game: GameEntry;
  otherGames: GameEntry[];
  onBackHome: () => void;
  onSelectGame: (id: string) => void;
}

export function GameDetailsPage({
  game,
  otherGames,
  onBackHome,
  onSelectGame,
}: GameDetailsPageProps) {
  const specs = [
    { label: 'Version', value: `v${game.version}` },
    { label: 'APK Size', value: game.fileSize },
    { label: 'Package ID', value: game.packageName, mono: true },
    { label: 'Requirement', value: game.minAndroid },
    { label: 'Updated', value: game.updatedAt },
    { label: 'Distribution', value: 'GitHub Releases Direct' },
  ];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
      {/* Breadcrumb back action */}
      <div className="mb-5 sm:mb-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition-colors py-1.5"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to all games</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
        {/* Left column: Artwork, narrative, highlights */}
        <div className="lg:col-span-8 space-y-6 sm:space-y-8 min-w-0">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-colors duration-200">
            <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-900">
              <GameArtwork
                src={game.banner}
                alt={`${game.name} illustrated showcase`}
                title={game.name}
                accentColor={game.accentColor}
                variant="banner"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 border-t border-slate-100 dark:border-slate-800">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 shadow-xs bg-slate-100 dark:bg-slate-800">
                <GameArtwork
                  src={game.icon}
                  alt={`${game.name} icon`}
                  title={game.name}
                  accentColor={game.accentColor}
                  variant="icon"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Mannu Games <span aria-hidden="true">&middot;</span> {game.genre}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                  {game.name}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                  {game.tagline}
                </p>
              </div>
            </div>
          </div>

          {/* About the game */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 space-y-4 transition-colors duration-200">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              About This Game
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {game.fullDescription.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* Key Highlights */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 space-y-4 transition-colors duration-200">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              Key Features
            </h2>
            <ul className="space-y-3">
              {game.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300"
                >
                  <Check
                    className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Release Notes */}
          <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 space-y-3 transition-colors duration-200">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                What&rsquo;s New in v{game.version}
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {game.updatedAt}
              </span>
            </div>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {game.releaseNotes}
            </p>
          </section>
        </div>

        {/* Right column: Contiguous Install Module & Package Specs */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 min-w-0">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 transition-colors duration-200">
            <div className="space-y-1 min-w-0">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Install Android APK
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {game.apkFileName}
              </p>
            </div>

            <InstallAction game={game} layout="expanded" />

            <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
              <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                Package Specifications
              </h3>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-2.5 flex items-center justify-between gap-4"
                  >
                    <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                      {spec.label}
                    </dt>
                    <dd
                      className={`text-slate-900 dark:text-slate-100 font-medium text-right truncate tabular-nums ${
                        spec.mono ? 'font-mono text-xs' : ''
                      }`}
                      title={spec.value}
                    >
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <ShieldCheck
                className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p>
                Signed release build distributed via GitHub Releases. Enable &ldquo;Install unknown apps&rdquo; in Android settings if prompted on first sideload.
              </p>
            </div>
          </div>

          {otherGames.length > 0 && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 transition-colors duration-200">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                More from Mannu Games
              </h3>
              <div className="space-y-3">
                {otherGames.map((item) => (
                  <a
                    key={item.id}
                    href={`/games/${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectGame(item.id);
                    }}
                    className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800">
                      <GameArtwork
                        src={item.icon}
                        alt={`${item.name} icon`}
                        title={item.name}
                        accentColor={item.accentColor}
                        variant="icon"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.genre} &middot; {item.fileSize}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
