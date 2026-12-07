import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Plus,
  RotateCcw,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import type { GameEntry } from '../types/game';
import type { SaveGamePayload } from '../data/catalog';
import { GameArtwork } from './GameArtwork';

interface AdminPortalProps {
  games: GameEntry[];
  hasLocalChanges: boolean;
  onSaveGame: (payload: SaveGamePayload) => GameEntry;
  onResetCatalog: () => void;
}

const NEW_GAME_KEY = '__new__';
const ADMIN_PASSCODE = 'MANNU2011';

function isSafeImageSrc(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeApkUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function readImageFileAsDataUrl(
  file: File,
  maxDim: number,
  useJpegCompression: boolean
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 220 * 1024) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      if (useJpegCompression) {
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } else {
        resolve(canvas.toDataURL('image/png'));
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function AdminPortal({
  games,
  hasLocalChanges,
  onSaveGame,
  onResetCatalog,
}: AdminPortalProps) {
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string>(NEW_GAME_KEY);
  const [title, setTitle] = useState('');
  const [logoImage, setLogoImage] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [apkUrl, setApkUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleOpenTrigger = () => {
    if (isUnlocked) {
      handleLockClose();
      return;
    }
    setIsPromptOpen((prev) => !prev);
    setPasswordInput('');
    setPasswordError(null);
  };

  const handleUnlockSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (passwordInput === ADMIN_PASSCODE) {
      setIsUnlocked(true);
      setIsPromptOpen(false);
      setPasswordInput('');
      setPasswordError(null);
    } else {
      setPasswordError('Incorrect password. Please try again.');
    }
  };

  const handleLockClose = () => {
    setIsUnlocked(false);
    setIsPromptOpen(false);
    setPasswordInput('');
    setPasswordError(null);
    setErrorMessage(null);
    setStatusMessage(null);
  };

  const selectTarget = (nextId: string) => {
    setSelectedId(nextId);
    setErrorMessage(null);
    setStatusMessage(null);

    if (nextId === NEW_GAME_KEY) {
      setTitle('');
      setLogoImage('');
      setBannerImage('');
      setApkUrl('');
      return;
    }

    const match = games.find((g) => g.id === nextId);
    if (match) {
      setTitle(match.name);
      setLogoImage(match.icon);
      setBannerImage(match.banner);
      setApkUrl(match.apkUrl);
    }
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please choose a valid PNG, JPG, or WebP image file for the logo.');
      return;
    }

    try {
      const dataUrl = await readImageFileAsDataUrl(file, 512, false);
      setLogoImage(dataUrl);
      setErrorMessage(null);
      setStatusMessage(null);
    } catch {
      setErrorMessage('Failed to load the selected logo image file.');
    }
  };

  const handleBannerUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please choose a valid PNG, JPG, or WebP image file for the banner.');
      return;
    }

    try {
      const dataUrl = await readImageFileAsDataUrl(file, 1280, true);
      setBannerImage(dataUrl);
      setErrorMessage(null);
      setStatusMessage(null);
    } catch {
      setErrorMessage('Failed to load the selected banner image file.');
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const trimmedTitle = title.trim();
    const trimmedLogo = logoImage.trim();
    const trimmedBanner = bannerImage.trim();
    const trimmedApk = apkUrl.trim();

    if (!trimmedTitle) {
      setErrorMessage('Enter a game title.');
      return;
    }
    if (trimmedLogo && !isSafeImageSrc(trimmedLogo)) {
      setErrorMessage('Enter a valid logo image URL, /games/ path, or upload an image file.');
      return;
    }
    if (trimmedBanner && !isSafeImageSrc(trimmedBanner)) {
      setErrorMessage('Enter a valid banner image URL, /src/ path, or upload an image file.');
      return;
    }
    if (!isSafeApkUrl(trimmedApk)) {
      setErrorMessage('Enter a valid direct .apk download URL (https:// or /path).');
      return;
    }

    try {
      const isNew = selectedId === NEW_GAME_KEY;
      const saved = onSaveGame({
        id: isNew ? undefined : selectedId,
        name: trimmedTitle,
        icon: trimmedLogo,
        banner: trimmedBanner,
        apkUrl: trimmedApk,
      });

      setSelectedId(saved.id);
      setTitle(saved.name);
      setLogoImage(saved.icon);
      setBannerImage(saved.banner);
      setApkUrl(saved.apkUrl);
      setStatusMessage(
        isNew
          ? `Added "${saved.name}" and saved to this browser.`
          : `Updated "${saved.name}" details, images, and APK link.`
      );
    } catch {
      setErrorMessage(
        'Could not save changes to browser storage. Try a smaller image or external image URL.'
      );
    }
  };

  const handleReset = () => {
    onResetCatalog();
    selectTarget(NEW_GAME_KEY);
    setStatusMessage('Restored default games.json catalogue.');
  };

  return (
    <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Subtle bottom Admin trigger bar */}
        <div className="py-2.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleOpenTrigger}
            aria-expanded={isUnlocked || isPromptOpen}
            aria-controls="footer-admin-portal-panel"
            className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors py-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            {isUnlocked ? (
              <Unlock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Admin</span>
          </button>

          {isUnlocked && (
            <button
              type="button"
              onClick={handleLockClose}
              className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors py-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lock / Close</span>
            </button>
          )}
        </div>

        {/* Password prompt when locked */}
        {!isUnlocked && isPromptOpen && (
          <div
            id="footer-admin-portal-panel"
            className="pb-5 pt-2 border-t border-slate-200/80 dark:border-slate-800"
          >
            <form
              onSubmit={handleUnlockSubmit}
              className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 max-w-md space-y-3"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Admin Password
                </label>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <input
                    id="admin-password-input"
                    type="password"
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    placeholder="Enter password"
                    className="flex-1 min-w-[160px] min-h-[42px] px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center min-h-[42px] px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Unlock
                    </button>
                    <button
                      type="button"
                      onClick={handleLockClose}
                      className="inline-flex items-center justify-center min-h-[42px] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>

              {passwordError && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400" role="alert">
                  {passwordError}
                </p>
              )}
            </form>
          </div>
        )}

        {/* Unlocked compact Admin Portal panel */}
        {isUnlocked && (
          <div
            id="footer-admin-portal-panel"
            className="pb-6 pt-2 border-t border-slate-200/80 dark:border-slate-800"
          >
            <form
              onSubmit={handleSubmit}
              className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-5"
            >
              {/* Mode / Game selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                  <label
                    htmlFor="admin-game-select"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
                  >
                    Target Game
                  </label>
                  <select
                    id="admin-game-select"
                    value={selectedId}
                    onChange={(e) => selectTarget(e.target.value)}
                    className="min-h-[42px] w-full sm:w-72 px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value={NEW_GAME_KEY}>+ Add New Game</option>
                    {games.map((game) => (
                      <option key={game.id} value={game.id}>
                        Edit: {game.name}
                      </option>
                    ))}
                  </select>

                  {selectedId !== NEW_GAME_KEY && (
                    <button
                      type="button"
                      onClick={() => selectTarget(NEW_GAME_KEY)}
                      className="inline-flex items-center gap-1 min-h-[42px] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add New Game</span>
                    </button>
                  )}
                </div>

                {hasLocalChanges && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset local changes</span>
                  </button>
                )}
              </div>

              {/* Essential 4-field grid: Title, APK Link, Logo Image, Cover/Banner Image */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                {/* 1. Game Title */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-game-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Game Title
                  </label>
                  <input
                    id="admin-game-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. River Lanterns"
                    className="w-full min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* 2. APK Download Link */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-game-apk"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    APK Download Link
                  </label>
                  <input
                    id="admin-game-apk"
                    type="text"
                    required
                    value={apkUrl}
                    onChange={(e) => setApkUrl(e.target.value)}
                    placeholder="https://github.com/.../game.apk"
                    className="w-full min-h-[44px] px-3 py-2 text-sm font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {/* 3. Logo Image (1:1 icon upload or URL + instant preview) */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-game-logo"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Logo Image (Icon)
                  </label>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                    <div className="w-[44px] h-[44px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0">
                      <GameArtwork
                        src={isSafeImageSrc(logoImage) ? logoImage : ''}
                        alt="Logo preview"
                        title={title || 'Icon'}
                        variant="icon"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <input
                      id="admin-game-logo"
                      type="text"
                      value={logoImage.startsWith('data:image/') ? '' : logoImage}
                      onChange={(e) => setLogoImage(e.target.value)}
                      placeholder={
                        logoImage.startsWith('data:image/')
                          ? 'Uploaded icon ready (or paste URL)'
                          : '/games/my-icon.png or https://...'
                      }
                      className="flex-1 min-w-[140px] min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="sr-only"
                      aria-label="Upload logo image file"
                    />
                    <button
                      type="button"
                      onClick={() => logoFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title="Upload logo image file"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload</span>
                    </button>
                  </div>
                </div>

                {/* 4. Cover / Banner Image (16:9 showcase upload or URL + instant preview) */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="admin-game-banner"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Cover / Banner Image (16:9)
                  </label>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                    <div className="w-[78px] h-[44px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0">
                      <GameArtwork
                        src={isSafeImageSrc(bannerImage) ? bannerImage : ''}
                        alt="Banner preview"
                        title={title || 'Cover'}
                        variant="banner"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <input
                      id="admin-game-banner"
                      type="text"
                      value={bannerImage.startsWith('data:image/') ? '' : bannerImage}
                      onChange={(e) => setBannerImage(e.target.value)}
                      placeholder={
                        bannerImage.startsWith('data:image/')
                          ? 'Uploaded banner ready (or paste URL)'
                          : 'https://... or /src/assets/...'
                      }
                      className="flex-1 min-w-[140px] min-h-[44px] px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <input
                      ref={bannerFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBannerUpload}
                      className="sr-only"
                      aria-label="Upload cover banner image file"
                    />
                    <button
                      type="button"
                      onClick={() => bannerFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title="Upload cover banner image file"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Save action & feedback */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="min-h-[20px]">
                  {errorMessage && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-400" role="alert">
                      {errorMessage}
                    </p>
                  )}
                  {statusMessage && !errorMessage && (
                    <p
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                      role="status"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{statusMessage}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleLockClose}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Lock / Close
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
