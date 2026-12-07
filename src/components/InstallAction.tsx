import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  X,
} from 'lucide-react';
import type { GameEntry } from '../types/game';
import {
  formatBytes,
  initiateApkDownload,
  type ApkDownloadState,
} from '../utils/apkDownloader';

interface InstallActionProps {
  game: GameEntry;
  layout?: 'compact' | 'expanded';
}

export function InstallAction({ game, layout = 'compact' }: InstallActionProps) {
  const [downloadState, setDownloadState] = useState<ApkDownloadState>({ status: 'idle' });
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortControllerRef.current?.abort();
    setDownloadState({ status: 'idle' });
  }, [game.id, game.apkUrl]);

  const isBusy =
    downloadState.status === 'preparing' || downloadState.status === 'downloading';

  const handleInstallClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (isBusy) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    await initiateApkDownload(game, setDownloadState, controller.signal);
  };

  const handleCancel = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    abortControllerRef.current?.abort();
    setDownloadState({ status: 'idle' });
  };

  const handleFallbackClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      event.preventDefault();
      setDownloadState({
        status: 'error',
        message: 'You appear to be offline. Reconnect to download the APK file.',
      });
      return;
    }
    setDownloadState({
      status: 'completed',
      method: 'native-link',
      message: `Direct APK download started for ${game.apkFileName}.`,
    });
  };

  const buttonText = (() => {
    if (downloadState.status === 'preparing') return 'Preparing APK...';
    if (downloadState.status === 'downloading') {
      return downloadState.progress !== null
        ? `Downloading ${downloadState.progress}%`
        : 'Downloading APK...';
    }
    if (downloadState.status === 'completed') {
      return 'Download Again';
    }
    if (downloadState.status === 'error') {
      return 'Retry Install';
    }
    return layout === 'expanded' ? `Install APK (${game.fileSize})` : 'Install';
  })();

  return (
    <div
      className={layout === 'expanded' ? 'space-y-3' : 'space-y-2.5 w-full'}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={
          layout === 'expanded'
            ? 'flex flex-col gap-2.5'
            : 'flex items-center justify-between gap-3'
        }
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            type="button"
            onClick={handleInstallClick}
            disabled={isBusy}
            className={`inline-flex items-center justify-center gap-2 font-semibold text-sm rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-80 disabled:cursor-wait ${
              layout === 'expanded'
                ? 'w-full min-h-[48px] px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                : 'min-h-[42px] px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isBusy ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{buttonText}</span>
          </button>

          {isBusy && (
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel download"
              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Fallback direct APK download link */}
        <a
          href={game.apkUrl}
          download={game.apkFileName}
          onClick={handleFallbackClick}
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors whitespace-nowrap shrink-0 ${
            layout === 'expanded' ? 'py-1.5' : 'py-2'
          }`}
          title={`Direct APK download: ${game.apkFileName}`}
        >
          <span>Direct APK link</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      {/* Real streaming progress bar (only rendered during an active byte stream) */}
      {downloadState.status === 'downloading' && (
        <div
          className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between text-xs text-slate-700 font-medium tabular-nums">
            <span>{game.apkFileName}</span>
            <span>
              {downloadState.totalBytes
                ? `${formatBytes(downloadState.loadedBytes)} / ${formatBytes(downloadState.totalBytes)}`
                : formatBytes(downloadState.loadedBytes)}
            </span>
          </div>
          {downloadState.progress !== null && (
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-[width] duration-150"
                style={{ width: `${downloadState.progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Download confirmation */}
      {downloadState.status === 'completed' && (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50/80 text-emerald-950 p-3 text-xs leading-relaxed flex items-start gap-2.5"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2
            className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700"
            aria-hidden="true"
          />
          <div className="space-y-1 min-w-0">
            <p className="font-semibold">APK Download Started</p>
            <p className="text-slate-700 break-words">{downloadState.message}</p>
          </div>
        </div>
      )}

      {/* Download error state with fallback action */}
      {downloadState.status === 'error' && (
        <div
          className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 flex items-start gap-2.5"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
          <div className="space-y-1.5 min-w-0">
            <p className="font-semibold">Download Error</p>
            <p className="break-words">{downloadState.message}</p>
            <a
              href={game.apkUrl}
              download={game.apkFileName}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-rose-900 underline underline-offset-2 hover:text-rose-700"
            >
              <span>Try direct download ({game.apkFileName})</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
