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

function validateDownloadUrl(rawUrl: string): URL | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function triggerAnchorDownload(href: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.setAttribute('download', fileName);
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function initiateApkDownload(
  game: GameEntry,
  onUpdate: (nextState: ApkDownloadState) => void,
  signal?: AbortSignal
): Promise<void> {
  const parsedUrl = validateDownloadUrl(game.apkUrl);
  if (!parsedUrl) {
    onUpdate({
      status: 'error',
      message: `Invalid APK download URL for ${game.name}. Check apkUrl in src/data/games.json or try the fallback direct link below.`,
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

  const isSameOrigin = parsedUrl.origin === window.location.origin;

  // Cross-origin hosts like GitHub Releases serve attachment headers directly without CORS.
  // Trigger native browser download immediately without faking progress or causing CORS errors.
  if (!isSameOrigin) {
    try {
      triggerAnchorDownload(parsedUrl.toString(), game.apkFileName);
      onUpdate({
        status: 'completed',
        method: 'native-link',
        message: `Download initiated from GitHub Releases for ${game.apkFileName}. If your browser did not start automatically, use the direct download link below.`,
      });
    } catch (err) {
      onUpdate({
        status: 'error',
        message:
          err instanceof Error
            ? `Unable to start download (${err.message}). Use the fallback direct link below.`
            : 'Unable to start download. Use the fallback direct link below.',
      });
    }
    return;
  }

  onUpdate({ status: 'preparing' });

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: 'GET',
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    if (!response.body) {
      triggerAnchorDownload(parsedUrl.toString(), game.apkFileName);
      onUpdate({
        status: 'completed',
        method: 'native-link',
        message: `Download started for ${game.apkFileName}. Use the fallback direct link below if needed.`,
      });
      return;
    }

    const contentLengthHeader = response.headers.get('Content-Length');
    const totalBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) : null;
    const validTotal =
      totalBytes && Number.isFinite(totalBytes) && totalBytes > 0 ? totalBytes : null;

    const reader = response.body.getReader();
    const chunks: BlobPart[] = [];
    let loadedBytes = 0;

    onUpdate({
      status: 'downloading',
      progress: validTotal ? 0 : null,
      loadedBytes: 0,
      totalBytes: validTotal,
    });

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        loadedBytes += value.byteLength;
        const progress = validTotal
          ? Math.min(100, Math.round((loadedBytes / validTotal) * 100))
          : null;
        onUpdate({
          status: 'downloading',
          progress,
          loadedBytes,
          totalBytes: validTotal,
        });
      }
    }

    const blob = new Blob(chunks, { type: 'application/vnd.android.package-archive' });
    const objectUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(objectUrl, game.apkFileName);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);

    onUpdate({
      status: 'completed',
      method: 'blob',
      message: `${game.apkFileName} downloaded (${formatBytes(loadedBytes)}). Open the file on your Android device to install.`,
    });
  } catch (err) {
    if (signal?.aborted) {
      onUpdate({ status: 'idle' });
      return;
    }

    onUpdate({
      status: 'error',
      message:
        err instanceof Error
          ? `APK download failed (${err.message}). Try the fallback direct download link below.`
          : 'APK download failed. Try the fallback direct download link below.',
    });
  }
}
