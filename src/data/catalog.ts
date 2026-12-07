import gamesJson from './games.json';
import type { GameEntry } from '../types/game';

export const DEFAULT_GAMES_CATALOG: GameEntry[] = gamesJson as GameEntry[];

const STORAGE_KEY = 'mannu_games_catalog_v1';

interface StoredCatalogChanges {
  overrides: Record<string, Partial<GameEntry>>;
  additions: GameEntry[];
}

export interface SaveGamePayload {
  id?: string;
  name: string;
  icon: string;
  banner: string;
  apkUrl: string;
}

function readStoredChanges(): StoredCatalogChanges {
  if (typeof window === 'undefined') {
    return { overrides: {}, additions: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { overrides: {}, additions: [] };
    const parsed = JSON.parse(raw) as Partial<StoredCatalogChanges>;
    return {
      overrides:
        parsed.overrides && typeof parsed.overrides === 'object'
          ? parsed.overrides
          : {},
      additions: Array.isArray(parsed.additions) ? parsed.additions : [],
    };
  } catch {
    return { overrides: {}, additions: [] };
  }
}

function writeStoredChanges(changes: StoredCatalogChanges): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(changes));
}

export function hasStoredCatalogChanges(): boolean {
  const { overrides, additions } = readStoredChanges();
  return Object.keys(overrides).length > 0 || additions.length > 0;
}

export function loadCatalog(): GameEntry[] {
  const { overrides, additions } = readStoredChanges();
  const baseMerged = DEFAULT_GAMES_CATALOG.map((game) => {
    const patch = overrides[game.id];
    return patch ? { ...game, ...patch, id: game.id } : game;
  });

  const existingIds = new Set(baseMerged.map((g) => g.id));
  const uniqueAdditions = additions.filter(
    (item) => item && typeof item.id === 'string' && !existingIds.has(item.id)
  );

  return [...baseMerged, ...uniqueAdditions];
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'mannu-game';
}

export function deriveApkFileName(apkUrl: string, fallbackSlug: string): string {
  try {
    const parsed = new URL(apkUrl, 'https://localhost');
    const segments = parsed.pathname.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    if (lastSegment && lastSegment.toLowerCase().endsWith('.apk')) {
      return decodeURIComponent(lastSegment);
    }
  } catch {
    // Fall back to slug-based filename below.
  }
  return `${fallbackSlug}.apk`;
}

export function saveGameToCatalog(
  payload: SaveGamePayload,
  currentCatalog: GameEntry[]
): { games: GameEntry[]; savedGame: GameEntry } {
  const cleanName = payload.name.trim();
  const cleanIcon = payload.icon.trim();
  const cleanBanner = payload.banner.trim();
  const cleanApkUrl = payload.apkUrl.trim();
  const changes = readStoredChanges();

  if (payload.id) {
    const existingDefault = DEFAULT_GAMES_CATALOG.find((g) => g.id === payload.id);
    if (existingDefault) {
      const nextFileName = deriveApkFileName(cleanApkUrl, existingDefault.id);
      changes.overrides[existingDefault.id] = {
        ...changes.overrides[existingDefault.id],
        name: cleanName,
        icon: cleanIcon,
        banner: cleanBanner,
        apkUrl: cleanApkUrl,
        apkFileName: nextFileName,
      };
      writeStoredChanges(changes);
      const nextGames = loadCatalog();
      const savedGame =
        nextGames.find((g) => g.id === existingDefault.id) ?? existingDefault;
      return { games: nextGames, savedGame };
    }

    const additionIdx = changes.additions.findIndex((g) => g.id === payload.id);
    if (additionIdx !== -1) {
      const existingAddition = changes.additions[additionIdx];
      const nextFileName = deriveApkFileName(cleanApkUrl, existingAddition.id);
      const updatedAddition: GameEntry = {
        ...existingAddition,
        name: cleanName,
        icon: cleanIcon,
        banner: cleanBanner,
        apkUrl: cleanApkUrl,
        apkFileName: nextFileName,
      };
      changes.additions[additionIdx] = updatedAddition;
      writeStoredChanges(changes);
      return { games: loadCatalog(), savedGame: updatedAddition };
    }
  }

  const baseSlug = slugifyTitle(cleanName);
  const usedIds = new Set(currentCatalog.map((g) => g.id));
  let uniqueId = baseSlug;
  let counter = 2;
  while (usedIds.has(uniqueId)) {
    uniqueId = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const now = new Date();
  const monthYear = now.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const apkFileName = deriveApkFileName(cleanApkUrl, uniqueId);
  const newGame: GameEntry = {
    id: uniqueId,
    name: cleanName,
    tagline: 'Direct Android APK release from Mannu Games.',
    shortDescription: `Download and install ${cleanName} directly on your Android device.`,
    fullDescription: [
      `${cleanName} is available as a direct Android APK installer via Mannu Games.`,
    ],
    genre: 'Indie',
    version: '1.0.0',
    fileSize: 'Direct APK',
    packageName: `com.mannugames.${uniqueId.replace(/-/g, '')}`,
    minAndroid: 'Android 8.0+',
    updatedAt: monthYear,
    icon: cleanIcon,
    banner: cleanBanner,
    apkUrl: cleanApkUrl,
    apkFileName,
    featured: false,
    highlights: [
      'Direct Android APK download from the Mannu Games storefront',
      'Clean offline-ready installation with no third-party launcher required',
    ],
    releaseNotes: `Published ${cleanName} to the Mannu Games catalogue.`,
    accentColor: '#2563EB',
  };

  changes.additions.push(newGame);
  writeStoredChanges(changes);

  return { games: loadCatalog(), savedGame: newGame };
}

export function resetCatalogChanges(): GameEntry[] {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return loadCatalog();
}

export function getGameById(
  games: GameEntry[],
  id: string
): GameEntry | undefined {
  return games.find((game) => game.id === id);
}

export function getFeaturedGame(games: GameEntry[]): GameEntry {
  return games.find((game) => game.featured) ?? games[0];
}

export function getUniqueGenres(games: GameEntry[]): string[] {
  const genres = Array.from(new Set(games.map((game) => game.genre)));
  return ['All Games', ...genres];
}
