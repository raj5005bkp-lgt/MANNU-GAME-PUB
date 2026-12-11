import type { GameEntry } from '../types/game';

export type ApkDownloadState =
  | { status: 'idle' }
  | { status: 'preparing' }
  | {
      status: 'downloading';
      progress: number | null;
      loadedBytes: number;
      totalBytes: number | null;
    }
  | {
      status: 'completed';
      method: 'blob' | 'native-link';
      message: string;
    }
  | {
      status: 'error';
      message: string;
    };

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export function normalizeApkInputUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/') ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  // Auto-prepend https:// if user entered a domain without protocol (e.g. drive.google.com/...)
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/|$)/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function toDirectDownloadUrl(parsed: URL): URL {
  const host = parsed.hostname.toLowerCase();

  // Google Drive share links -> direct download endpoint
  if (host === 'drive.google.com') {
    const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const idFromQuery = parsed.searchParams.get('id');
    const fileId = fileMatch?.[1] || idFromQuery;
    if (fileId) {
      return new URL(
        `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`
      );
    }
  }

  // Dropbox share links -> force direct download (dl=1)
  if (host.endsWith('dropbox.com')) {
    const next = new URL(parsed.toString());
    next.searchParams.set('dl', '1');
    return next;
  }

  // GitHub blob page links -> raw downloadable file
  if (host === 'github.com') {
    const blobMatch = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (blobMatch) {
      const [, owner, repo, rest] = blobMatch;
      return new URL(`https://raw.githubusercontent.com/${owner}/${repo}/${rest}`);
    }
  }

  return parsed;
}

export function resolveApkDownloadUrl(rawUrl: string): URL | null {
  const normalized = normalizeApkInputUrl(rawUrl);
  if (!normalized) return null;

  try {
    const parsed = new URL(normalized, window.location.origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return toDirectDownloadUrl(parsed);
  } catch {
    return null;
  }
}

export function isPlaceholderApkUrl(rawUrl: string): boolean {
  const normalized = normalizeApkInputUrl(rawUrl).toLowerCase();
  return normalized.startsWith('https://github.com/mannugames/');
}

export function getResolvedApkHref(rawUrl: string): string {
  return resolveApkDownloadUrl(rawUrl)?.toString() ?? rawUrl;
}

function triggerNativeAnchorDownload(
  href: string,
  fileName: string,
  openInNewTab: boolean
): void {
  const link = document.createElement('a');
  link.href = href;
  link.setAttribute('download', fileName);
  if (openInNewTab) {
    link.target = '_blank';
  }
  link.rel = 'noopener noreferrer';
  link.style.position = 'fixed';
  link.style.left = '-9999px';
  link.style.opacity = '0';
  document.body.appendChild(link);
  link.click();

  // Keep link attached long enough for mobile browsers / download managers to dispatch.
  window.setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }, 2500);
}

export async function initiateApkDownload(
  game: GameEntry,
  onUpdate: (nextState: ApkDownloadState) => void,
  signal?: AbortSignal
): Promise<void> {
  const parsedUrl = resolveApkDownloadUrl(game.apkUrl);
  if (!parsedUrl) {
    onUpdate({
      status: 'error',
      message: `Invalid APK download URL for ${game.name}. Update the APK link in Admin or try the direct link below.`,
    });
    return;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    onUpdate({
      status: 'error',
      message:
        'No internet connection detected. Reconnect and retry, or use the direct APK download link below.',
    });
    return;
  }

  const directHref = parsedUrl.toString();
  const isSameOrigin = parsedUrl.origin === window.location.origin;

  // Trigger download synchronously inside the user tap gesture so mobile Chrome, Safari,
  // and embedded views never lose user-activation or crash allocating huge in-memory Blobs.
  try {
    triggerNativeAnchorDownload(directHref, game.apkFileName, !isSameOrigin);
  } catch (err) {
    onUpdate({
      status: 'error',
      message:
        err instanceof Error
          ? `Unable to start download (${err.message}). Tap the direct APK link below.`
          : 'Unable to start download. Tap the direct APK link below.',
    });
    return;
  }

  if (!isSameOrigin) {
    onUpdate({
      status: 'completed',
      method: 'native-link',
      message: `Download initiated for ${game.apkFileName}. Check your browser's Downloads bar or tap the direct APK link below if prompted.`,
    });
    return;
  }

  // For same-origin paths, verify asynchronously that the file actually exists and isn't an SPA HTML fallback.
  onUpdate({
    status: 'completed',
    method: 'native-link',
    message: `Download started for ${game.apkFileName}. Check your device Downloads folder.`,
  });

  try {
    const headResponse = await fetch(directHref, { method: 'HEAD', signal });
    const contentType = (headResponse.headers.get('content-type') || '').toLowerCase();
    if (!headResponse.ok || contentType.includes('text/html')) {
      onUpdate({
        status: 'error',
        message: `No APK file was found at ${parsedUrl.pathname}. Check the APK download URL in Admin.`,
      });
    }
  } catch {
    // Ignore abort/HEAD network hiccups once native download was dispatched.
  }
}
