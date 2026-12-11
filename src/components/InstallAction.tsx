import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  X,
} from 'lucide-react';
import type { GameEntry } from '../types/game';
import {
  formatBytes,
  getResolvedApkHref,
  isPlaceholderApkUrl,
  resolveApkDownloadUrl,
  type ApkDownloadState,
} from '../utils/apkDownloader';
import { LabelSlideButton } from './LabelSlideButton';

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

  const parsedUrl = resolveApkDownloadUrl(game.apkUrl);
  const resolvedHref = parsedUrl ? parsedUrl.toString() : getResolvedApkHref(game.apkUrl);
  const isPlaceholder = isPlaceholderApkUrl(game.apkUrl);
  const isValidHref = Boolean(parsedUrl) && !isPlaceholder;
  const isExternalHref = Boolean(
    parsedUrl &&
      !isPlaceholder &&
      (typeof window === 'undefined' || parsedUrl.origin !== window.location.origin)
  );

  const isBusy =
    downloadState.status === 'preparing' || downloadState.status === 'downloading';

  const placeholderErrorMessage =
    `No live APK link is synced yet for ${game.name}. On your main device, open Admin in the footer, connect Google (raj5005bkp@gmail.com), and save/sync your real APK URL so mobile & other devices receive it.`;

  const handleInstallClick = (
    event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    event.stopPropagation();
    if (isBusy) {
      event.preventDefault();
      return;
    }

    if (isPlaceholder) {
      event.preventDefault();
      setDownloadState({
        status: 'error',
        message: placeholderErrorMessage,
      });
      return;
    }

    if (!parsedUrl) {
      event.preventDefault();
      setDownloadState({
        status: 'error',
        message: `Invalid APK download URL for ${game.name}. Update the APK link in Admin or check the link below.`,
      });
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      event.preventDefault();
      setDownloadState({
        status: 'error',
        message:
          'No internet connection detected. Reconnect and retry, or use the direct APK download link below.',
      });
      return;
    }

    setDownloadState({
      status: 'completed',
      method: 'native-link',
      message: `Download started for ${game.apkFileName}. Check your browser's Downloads bar or tap the direct APK link below if prompted.`,
    });

    // For same-origin APK links, check in background that the path isn't an SPA HTML fallback.
    if (!isExternalHref) {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      void fetch(parsedUrl.toString(), { method: 'HEAD', signal: controller.signal })
        .then((res) => {
          const contentType = (res.headers.get('content-type') || '').toLowerCase();
          if (!res.ok || contentType.includes('text/html')) {
            setDownloadState({
              status: 'error',
              message: `No APK file was found at ${parsedUrl.pathname}. Check the APK download URL in Admin.`,
            });
          }
        })
        .catch(() => {
          // Ignore network/abort hiccups once native download was triggered.
        });
    }
  };

  const handleCancel = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    abortControllerRef.current?.abort();
    setDownloadState({ status: 'idle' });
  };

  const handleFallbackClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    if (isPlaceholder) {
      event.preventDefault();
      setDownloadState({
        status: 'error',
        message: placeholderErrorMessage,
      });
      return;
    }
    if (!parsedUrl) {
      event.preventDefault();
      setDownloadState({
        status: 'error',
        message: `Invalid APK download URL for ${game.name}. Update the APK link in Admin.`,
      });
      return;
    }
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
    if (downloadState.status === 'preparing') return 'PREPARING...';
    if (downloadState.status === 'downloading') {
      return downloadState.progress !== null
        ? `DOWNLOADING ${downloadState.progress}%`
        : 'DOWNLOADING...';
    }
    if (downloadState.status === 'completed') {
      return 'DOWNLOAD AGAIN';
    }
    if (downloadState.status === 'error') {
      return 'RETRY INSTALL';
    }
    return layout === 'expanded' ? `INSTALL (${game.fileSize})` : 'INSTALL';
  })();

  const isExpanded = layout === 'expanded';

  return (
    <div
      className={isExpanded ? 'space-y-3' : 'space-y-2.5 w-full'}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={
          isExpanded
            ? 'flex flex-col gap-2.5'
            : 'flex flex-wrap items-center justify-between gap-2.5'
        }
      >
        <div className="flex items-center gap-2 min-w-0">
          <LabelSlideButton
            label={buttonText}
            link={isValidHref ? resolvedHref : undefined}
            download={isValidHref ? game.apkFileName : undefined}
            newTab={isExternalHref}
            onClick={handleInstallClick}
            disabled={isBusy}
            padding={isExpanded ? '8px 20px 8px 10px' : '6px 15px 6px 7px'}
            gap={isExpanded ? 12 : 9}
            font={{
              fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
              fontSize: isExpanded ? '14px' : '13px',
              fontWeight: 600,
              letterSpacing: '0.03em',
              lineHeight: '1.2em',
            }}
            colors={{
              fill: '#0299FCED',
              hoverFill: '#E8EF08',
              textColor: '#FFFAFA',
              hoverTextColor: '#660202',
            }}
            border={{
              borderColor: '#FFFFFF',
              borderStyle: 'solid',
              borderWidth: 0,
            }}
            hoverBorderColor="#343131"
            icon={{
              type: 'symbol',
              restSymbol: '🙃',
              hoverSymbol: '😁',
              color: '#DB6363',
              hoverColor: '#CD6565',
              background: '#2C2E2F',
              hoverBackground: '#8F89898F',
              size: isExpanded ? 18 : 16,
              padding: isExpanded ? 7 : 6,
              rounded: 100,
              angle: 315,
              side: 'left',
            }}
            style={isExpanded ? { width: '100%' } : undefined}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          />

          {isBusy && (
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel download"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Fallback direct APK download link */}
        {isValidHref && (
          <a
            href={resolvedHref}
            download={game.apkFileName}
            target={isExternalHref ? '_blank' : undefined}
            onClick={handleFallbackClick}
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 hover:decoration-blue-600 transition-colors whitespace-nowrap shrink-0 py-2"
            title={`Direct APK download: ${game.apkFileName}`}
          >
            <span>Direct APK link</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Real streaming progress bar (only rendered during an active byte stream) */}
      {downloadState.status === 'downloading' && (
        <div
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-3 space-y-1.5"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200 font-medium tabular-nums">
            <span className="truncate">{game.apkFileName}</span>
            <span className="shrink-0">
              {downloadState.totalBytes
                ? `${formatBytes(downloadState.loadedBytes)} / ${formatBytes(downloadState.totalBytes)}`
                : formatBytes(downloadState.loadedBytes)}
            </span>
          </div>
          {downloadState.progress !== null && (
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-[width] duration-150"
                style={{ width: `${downloadState.progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Download confirmation */}
      {downloadState.status === 'completed' && (
        <div
          className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 p-3 text-xs leading-relaxed flex items-start gap-2.5"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2
            className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400"
            aria-hidden="true"
          />
          <div className="space-y-1 min-w-0">
            <p className="font-semibold">APK Download Started</p>
            <p className="text-slate-700 dark:text-emerald-100/90 break-words">
              {downloadState.message}
            </p>
          </div>
        </div>
      )}

      {/* Download error state with fallback action */}
      {downloadState.status === 'error' && (
        <div
          className="rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/50 p-3 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2.5"
          role="alert"
        >
          <AlertCircle
            className="w-4 h-4 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400"
            aria-hidden="true"
          />
          <div className="space-y-1.5 min-w-0">
            <p className="font-semibold">
              {isPlaceholder ? 'APK Link Not Synced Yet' : 'Download Error'}
            </p>
            <p className="break-words">{downloadState.message}</p>
            {isValidHref && (
              <a
                href={resolvedHref}
                download={game.apkFileName}
                target={isExternalHref ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-rose-900 dark:text-rose-100 underline underline-offset-2 hover:text-rose-700 dark:hover:text-rose-300"
              >
                <span>Try direct download ({game.apkFileName})</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
