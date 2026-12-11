import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import gamesJson from './games.json';
import type { GameEntry } from '../types/game';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { normalizeApkInputUrl } from '../utils/apkDownloader';
import { optimizeDataUrlImage } from '../utils/imageOptimizer';

export const DEFAULT_GAMES_CATALOG: GameEntry[] = gamesJson as GameEntry[];

const STORAGE_KEY = 'mannu_games_catalog_v1';
const CLOUD_CACHE_KEY = 'mannu_games_cloud_cache_v1';
const GAMES_COLLECTION = 'games';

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

function readCloudCache(): GameEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CLOUD_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GameEntry[]) : [];
  } catch {
    return [];
  }
}

function writeCloudCache(cloudDocs: GameEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(cloudDocs));
  } catch {
    // Ignore storage quota errors for optional fast-boot cache.
  }
}

export function hasStoredCatalogChanges(): boolean {
  const { overrides, additions } = readStoredChanges();
  return Object.keys(overrides).length > 0 || additions.length > 0;
}

function sanitizeGameFromDoc(raw: Record<string, unknown>, docId: string): GameEntry | null {
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : docId;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const apkUrl = typeof raw.apkUrl === 'string' ? raw.apkUrl.trim() : '';
  if (!id || !name || !apkUrl) return null;

  const fallbackMatch = DEFAULT_GAMES_CATALOG.find((g) => g.id === id);

  return {
    id,
    name,
    tagline:
      typeof raw.tagline === 'string'
        ? raw.tagline
        : fallbackMatch?.tagline ?? 'Direct Android APK release from Mannu Games.',
    shortDescription:
      typeof raw.shortDescription === 'string'
        ? raw.shortDescription
        : fallbackMatch?.shortDescription ??
          `Download and install ${name} directly on your Android device.`,
    fullDescription:
      Array.isArray(raw.fullDescription) && raw.fullDescription.length > 0
        ? raw.fullDescription.filter((p): p is string => typeof p === 'string')
        : fallbackMatch?.fullDescription ?? [
            `${name} is available as a direct Android APK installer via Mannu Games.`,
          ],
    genre:
      typeof raw.genre === 'string' && raw.genre.trim()
        ? raw.genre
        : fallbackMatch?.genre ?? 'Indie',
    version:
      typeof raw.version === 'string' && raw.version.trim()
        ? raw.version
        : fallbackMatch?.version ?? '1.0.0',
    fileSize:
      typeof raw.fileSize === 'string' && raw.fileSize.trim()
        ? raw.fileSize
        : fallbackMatch?.fileSize ?? 'Direct APK',
    packageName:
      typeof raw.packageName === 'string' && raw.packageName.trim()
        ? raw.packageName
        : fallbackMatch?.packageName ?? `com.mannugames.${id.replace(/[^a-z0-9]/gi, '')}`,
    minAndroid:
      typeof raw.minAndroid === 'string' && raw.minAndroid.trim()
        ? raw.minAndroid
        : fallbackMatch?.minAndroid ?? 'Android 8.0+',
    updatedAt:
      typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
        ? raw.updatedAt
        : fallbackMatch?.updatedAt ?? 'December 2026',
    icon: typeof raw.icon === 'string' ? raw.icon : fallbackMatch?.icon ?? '',
    banner: typeof raw.banner === 'string' ? raw.banner : fallbackMatch?.banner ?? '',
    apkUrl,
    apkFileName:
      typeof raw.apkFileName === 'string' && raw.apkFileName.trim()
        ? raw.apkFileName
        : deriveApkFileName(apkUrl, id),
    featured:
      typeof raw.featured === 'boolean'
        ? raw.featured
        : fallbackMatch?.featured ?? false,
    highlights:
      Array.isArray(raw.highlights) && raw.highlights.length > 0
        ? raw.highlights.filter((h): h is string => typeof h === 'string')
        : fallbackMatch?.highlights ?? [
            'Direct Android APK download from the Mannu Games storefront',
            'Clean offline-ready installation with no third-party launcher required',
          ],
    releaseNotes:
      typeof raw.releaseNotes === 'string'
        ? raw.releaseNotes
        : fallbackMatch?.releaseNotes ?? `Published ${name} to the Mannu Games catalogue.`,
    accentColor:
      typeof raw.accentColor === 'string' && raw.accentColor.trim()
        ? raw.accentColor
        : fallbackMatch?.accentColor ?? '#2563EB',
  };
}

export function mergeWithCatalog(cloudDocs: GameEntry[]): GameEntry[] {
  const { overrides, additions } = readStoredChanges();
  const cloudById = new Map<string, GameEntry>();
  for (const item of cloudDocs) {
    cloudById.set(item.id, item);
  }

  const baseMerged = DEFAULT_GAMES_CATALOG.map((game) => {
    const cloudPatch = cloudById.get(game.id);
    const localPatch = overrides[game.id];
    const merged = cloudPatch ? { ...game, ...cloudPatch, id: game.id } : game;
    return localPatch ? { ...merged, ...localPatch, id: game.id } : merged;
  });

  const seenIds = new Set(baseMerged.map((g) => g.id));
  const extraCloud = cloudDocs.filter((item) => {
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });

  const extraLocal = additions.filter((item) => {
    if (!item || typeof item.id !== 'string' || seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });

  return [...baseMerged, ...extraCloud, ...extraLocal];
}

export function loadCatalog(): GameEntry[] {
  const cachedCloud = readCloudCache();
  return mergeWithCatalog(cachedCloud);
}

export function subscribeToCloudCatalog(
  onUpdate: (games: GameEntry[], hasCloudDocs: boolean) => void
): () => void {
  const gamesQuery = query(collection(db, GAMES_COLLECTION), limit(50));

  return onSnapshot(
    gamesQuery,
    (snapshot) => {
      const cloudDocs: GameEntry[] = [];
      snapshot.forEach((docSnap) => {
        const entry = sanitizeGameFromDoc(
          docSnap.data() as Record<string, unknown>,
          docSnap.id
        );
        if (entry) {
          cloudDocs.push(entry);
        }
      });

      writeCloudCache(cloudDocs);
      onUpdate(mergeWithCatalog(cloudDocs), cloudDocs.length > 0);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, GAMES_COLLECTION);
    }
  );
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (base || 'mannu-game').slice(0, 100);
}

export function deriveApkFileName(apkUrl: string, fallbackSlug: string): string {
  try {
    const parsed = new URL(normalizeApkInputUrl(apkUrl), 'https://localhost');
    const segments = parsed.pathname.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    if (lastSegment && lastSegment.toLowerCase().endsWith('.apk')) {
      return decodeURIComponent(lastSegment).slice(0, 250);
    }
  } catch {
    // Fall back to slug-based filename below.
  }
  return `${fallbackSlug}.apk`.slice(0, 250);
}

function buildNewGameEntry(
  id: string,
  name: string,
  icon: string,
  banner: string,
  apkUrl: string
): GameEntry {
  const now = new Date();
  const monthYear = now.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const apkFileName = deriveApkFileName(apkUrl, id);

  return {
    id,
    name: name.slice(0, 120),
    tagline: 'Direct Android APK release from Mannu Games.',
    shortDescription: `Download and install ${name.slice(0, 80)} directly on your Android device.`,
    fullDescription: [
      `${name.slice(0, 120)} is available as a direct Android APK installer via Mannu Games.`,
    ],
    genre: 'Indie',
    version: '1.0.0',
    fileSize: 'Direct APK',
    packageName: `com.mannugames.${id.replace(/[^a-z0-9]/gi, '').slice(0, 40) || 'game'}`,
    minAndroid: 'Android 8.0+',
    updatedAt: monthYear,
    icon,
    banner,
    apkUrl: apkUrl.slice(0, 2048),
    apkFileName,
    featured: false,
    highlights: [
      'Direct Android APK download from the Mannu Games storefront',
      'Clean offline-ready installation with no third-party launcher required',
    ],
    releaseNotes: `Published ${name.slice(0, 120)} to the Mannu Games catalogue.`,
    accentColor: '#2563EB',
  };
}

export function saveGameToCatalog(
  payload: SaveGamePayload,
  currentCatalog: GameEntry[]
): { games: GameEntry[]; savedGame: GameEntry } {
  const cleanName = payload.name.trim().slice(0, 120);
  const cleanIcon = payload.icon.trim();
  const cleanBanner = payload.banner.trim();
  const cleanApkUrl = normalizeApkInputUrl(payload.apkUrl).slice(0, 2048);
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

  const newGame = buildNewGameEntry(
    uniqueId,
    cleanName,
    cleanIcon,
    cleanBanner,
    cleanApkUrl
  );

  changes.additions.push(newGame);
  writeStoredChanges(changes);

  return { games: loadCatalog(), savedGame: newGame };
}

export async function saveGameToCloud(
  payload: SaveGamePayload,
  currentCatalog: GameEntry[]
): Promise<GameEntry> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin Google account sign-in is required to sync across devices.');
  }

  const cleanName = payload.name.trim().slice(0, 120);
  const cleanIcon = await optimizeDataUrlImage(payload.icon.trim(), 512, 260000);
  const cleanBanner = await optimizeDataUrlImage(payload.banner.trim(), 960, 360000);
  const cleanApkUrl = normalizeApkInputUrl(payload.apkUrl).slice(0, 2048);

  if (cleanIcon.length > 350000) {
    throw new Error('Logo image is too large for cloud sync. Please upload a smaller icon or paste an image URL.');
  }
  if (cleanBanner.length > 450000) {
    throw new Error('Cover banner image is too large for cloud sync. Please upload a smaller image or paste an image URL.');
  }

  let targetId = payload.id;
  if (!targetId) {
    const baseSlug = slugifyTitle(cleanName);
    const usedIds = new Set(currentCatalog.map((g) => g.id));
    let uniqueId = baseSlug;
    let counter = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseSlug}-${counter}`;
      counter += 1;
    }
    targetId = uniqueId;
  }

  const nextFileName = deriveApkFileName(cleanApkUrl, targetId);
  const existingEntry = currentCatalog.find((g) => g.id === targetId);
  const fullEntry: GameEntry = existingEntry
    ? {
        ...existingEntry,
        name: cleanName,
        icon: cleanIcon,
        banner: cleanBanner,
        apkUrl: cleanApkUrl,
        apkFileName: nextFileName,
      }
    : buildNewGameEntry(targetId, cleanName, cleanIcon, cleanBanner, cleanApkUrl);

  const docPath = `${GAMES_COLLECTION}/${targetId}`;
  const docRef = doc(db, GAMES_COLLECTION, targetId);

  let existsInCloud = false;
  try {
    const snap = await getDoc(docRef);
    existsInCloud = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (existsInCloud) {
    try {
      await updateDoc(docRef, {
        name: fullEntry.name,
        icon: fullEntry.icon,
        banner: fullEntry.banner,
        apkUrl: fullEntry.apkUrl,
        apkFileName: fullEntry.apkFileName,
        updatedBy: uid,
        lastSyncedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  } else {
    try {
      await setDoc(docRef, {
        id: fullEntry.id,
        name: fullEntry.name,
        tagline: fullEntry.tagline,
        shortDescription: fullEntry.shortDescription,
        fullDescription: fullEntry.fullDescription.slice(0, 10),
        genre: fullEntry.genre,
        version: fullEntry.version,
        fileSize: fullEntry.fileSize,
        packageName: fullEntry.packageName,
        minAndroid: fullEntry.minAndroid,
        updatedAt: fullEntry.updatedAt,
        icon: fullEntry.icon,
        banner: fullEntry.banner,
        apkUrl: fullEntry.apkUrl,
        apkFileName: fullEntry.apkFileName,
        featured: Boolean(fullEntry.featured),
        highlights: fullEntry.highlights.slice(0, 12),
        releaseNotes: fullEntry.releaseNotes.slice(0, 2000),
        accentColor: fullEntry.accentColor,
        updatedBy: uid,
        createdAt: serverTimestamp(),
        lastSyncedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  }

  // Remove any stale local-only copy of this game once safely synced to Firestore.
  if (typeof window !== 'undefined') {
    const changes = readStoredChanges();
    let modified = false;
    if (changes.overrides[targetId]) {
      delete changes.overrides[targetId];
      modified = true;
    }
    const filteredAdditions = changes.additions.filter((g) => g.id !== targetId);
    if (filteredAdditions.length !== changes.additions.length) {
      changes.additions = filteredAdditions;
      modified = true;
    }
    if (modified) {
      if (Object.keys(changes.overrides).length === 0 && changes.additions.length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        writeStoredChanges(changes);
      }
    }
  }

  return fullEntry;
}

export async function syncLocalEditsToCloud(
  currentCatalog: GameEntry[]
): Promise<number> {
  const { overrides, additions } = readStoredChanges();
  const pendingIds = new Set<string>([
    ...Object.keys(overrides),
    ...additions.map((g) => g.id),
  ]);

  let count = 0;
  for (const id of pendingIds) {
    const match = currentCatalog.find((g) => g.id === id);
    if (!match) continue;
    await saveGameToCloud(
      {
        id: match.id,
        name: match.name,
        icon: match.icon,
        banner: match.banner,
        apkUrl: match.apkUrl,
      },
      currentCatalog
    );
    count += 1;
  }

  return count;
}

export async function resetCloudCatalog(): Promise<void> {
  const gamesQuery = query(collection(db, GAMES_COLLECTION), limit(50));
  let snapshot;
  try {
    snapshot = await getDocs(gamesQuery);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, GAMES_COLLECTION);
  }

  for (const docSnap of snapshot.docs) {
    try {
      await deleteDoc(doc(db, GAMES_COLLECTION, docSnap.id));
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `${GAMES_COLLECTION}/${docSnap.id}`
      );
    }
  }

  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(CLOUD_CACHE_KEY);
  }
}

export function resetCatalogChanges(): GameEntry[] {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(CLOUD_CACHE_KEY);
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
