import { migrateGameId, migrateRecords, migrateTiers } from './migration.js';
import { sessionFetch } from './account.js';
import { avatarId } from './avatars.js';
import { GAME_MAP } from './categories.js';
import { mergeTiers } from './tiers.js';
import { curate, preferences, trainingIds } from './training.js';
import { computeFcrProfile, utcDay } from './scoring.js';
import type { LeaderboardEntry, PlayRecord, UserProgress } from '../types/game';

export const ACTIVE_USER_KEY = 'mindmayhem_active_user_v2';
const PROFILE_PREFIX = 'mindmayhem_profile_v2:';
const TUTORIAL_PREFIX = 'mindmayhem_tutorials_v1:';
const LEGACY_KEY_V2 = 'mindmayhem_progress_v2';
const LEGACY_KEY_V1 = 'mindmayhem_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  username: null,
  displayName: null,
  avatar: 'fox',
  records: [],
  gameTiers: {},
  soundEnabled: true,
  untimed: false,
  dailyGoal: 5,
  preferences: [],
};

export function setActiveUsername(username: string | null): void {
  try {
    if (username) localStorage.setItem(ACTIVE_USER_KEY, username);
    else localStorage.removeItem(ACTIVE_USER_KEY);
  } catch {
    // ignore
  }
}

function keyFor(username: string | null): string {
  return `${PROFILE_PREFIX}${username ?? '__guest__'}`;
}

function tutorialKeyFor(username: string | null): string {
  return `${TUTORIAL_PREFIX}${username ?? '__guest__'}`;
}

const sessionTutorials = new Map<string | null, Set<string>>();

function localTutorials(username: string | null) {
  const seen = sessionTutorials.get(username) ?? new Set<string>();
  sessionTutorials.set(username, seen);
  try {
    const saved = JSON.parse(localStorage.getItem(tutorialKeyFor(username)) ?? '[]');
    if (Array.isArray(saved)) {
      for (const id of saved) {
        const game = migrateGameId(String(id));
        if (Object.hasOwn(GAME_MAP, game)) seen.add(game);
      }
    }
  } catch {
    // Keep this session's history when the browser blocks storage.
  }
  return seen;
}

export function hasSeenTutorial(progress: UserProgress, gameId: string): boolean {
  const id = migrateGameId(gameId);
  if (localTutorials(progress.username).has(id) || progress.tutorials?.includes(id)) return true;
  if (progress.records.some((record) => record.gameId === id)) return true;
  // Every new cloud profile includes a default tier 1 for Expedition.
  if ((progress.gameTiers[id] ?? 0) >= (id === 'expedition' ? 2 : 1)) return true;
  if (progress.username) return false;
  try {
    return !!localStorage.getItem('forethought.daily.guest-play.' + id);
  } catch {
    return false;
  }
}

export function markTutorialSeen(username: string | null, gameId: string): void {
  const game = migrateGameId(gameId);
  const seen = localTutorials(username);
  if (seen.has(game)) return;
  seen.add(game);
  try {
    localStorage.setItem(tutorialKeyFor(username), JSON.stringify([...seen]));
  } catch {
    // The in-memory flag still applies.
  }
  if (username) void profileRequest(username, { action: 'tutorials', games: [game] }).catch(() => {});
}

export function clearTutorials(username: string | null): void {
  sessionTutorials.delete(username);
  try {
    localStorage.removeItem(tutorialKeyFor(username));
  } catch {
    // ignore
  }
}

export function loadProgress(username: string | null = null): UserProgress {
  try {
    const raw =
      localStorage.getItem(keyFor(username)) ??
      (!username ? (localStorage.getItem(LEGACY_KEY_V2) ?? localStorage.getItem(LEGACY_KEY_V1)) : null);
    if (!raw) return { ...DEFAULT_PROGRESS, username, displayName: username };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      username,
      tutorials: Array.isArray(parsed.tutorials)
        ? parsed.tutorials.map(migrateGameId).filter((id) => Object.hasOwn(GAME_MAP, id))
        : [],
      preferences: preferences(parsed.preferences),
      training: parsed.training && { ...parsed.training, ids: trainingIds(parsed.training.ids) },
      untimed: parsed.untimed === true,
      preferencesPending: parsed.preferencesPending,
      practiceTiers: migrateTiers(parsed.practiceTiers ?? {}),
      displayName: parsed.displayName ?? username,
      avatar: avatarId(parsed.avatar),
      records: Array.isArray(parsed.records) ? migrateRecords(parsed.records) : [],
      gameTiers:
        parsed.gameTiers && typeof parsed.gameTiers === 'object' ? migrateTiers(parsed.gameTiers) : {},
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      dailyGoal: typeof parsed.dailyGoal === 'number' ? parsed.dailyGoal : 5,
    };
  } catch {
    return { ...DEFAULT_PROGRESS, username, displayName: username };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(keyFor(progress.username), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function mergeRecords(a: PlayRecord[], b: PlayRecord[]): PlayRecord[] {
  const map = new Map<string, PlayRecord>();
  for (const r of a) map.set(r.id, r);
  for (const r of b) map.set(r.id, r);
  return Array.from(map.values()).sort((x, y) => x.timestamp - y.timestamp);
}

export function appendRecord(progress: UserProgress, record: PlayRecord, nextTier: number): UserProgress {
  // Only guests earn tiers locally. Signed-in tiers come back from the server.
  const saved = loadProgress(progress.username);
  const next: UserProgress = {
    ...progress,
    records: mergeRecords(saved.records, [...progress.records, record]),
    gameTiers: progress.username ? progress.gameTiers
      : mergeTiers(mergeTiers(progress.gameTiers, saved.gameTiers), { [record.gameId]: nextTier }),
  };
  saveProgress(next);
  return next;
}

export function clearProgress(username: string | null): UserProgress {
  const next: UserProgress = {
    ...DEFAULT_PROGRESS,
    username,
    displayName: username,
    records: [],
    gameTiers: {},
  };
  saveProgress(next);
  clearTutorials(username);
  return next;
}

export class MissingProfile extends Error {}
export async function fetchCloudProfile(
  rawUsername: string,
  transfer = false,
): Promise<UserProgress> {
  const res = await sessionFetch(
    '/api/profile?username=' + encodeURIComponent(rawUsername),
    { cache: 'no-store' },
  );
  if (res.status === 404) throw new MissingProfile();
  if (!res.ok) throw new Error('Profile sync is unavailable. Your saved games are safe.');
  const data = await res.json();
  const tutorials = new Set<string>((data.tutorials ?? []).map(migrateGameId));
  const local = localTutorials(data.username);
  if (transfer) {
    for (const game of localTutorials(null)) local.add(game);
  }
  // Retry offline guide visits and migrate flags from before profiles stored them.
  const games = [...local].filter((game) => !tutorials.has(game));
  if (games.length) void profileRequest(data.username, { action: 'tutorials', games }).catch(() => {});
  return {
    ...data,
    avatar: avatarId(data.avatar),
    tutorials: [...tutorials, ...games],
    records: migrateRecords(data.records).map((r) => ({ ...r, synced: true })),
    gameTiers: migrateTiers(data.gameTiers),
    preferences: preferences(data.preferences),
    dailyGoal: 5,
  };
}
export class ExpiredProof extends Error {}
export class ImportLimit extends Error {}
export async function profileRequest(username: string, body: Record<string, unknown>) {
  const res = await sessionFetch('/api/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({ username, ...body }),
  });
  if (res.status === 422 && body.record) throw new ExpiredProof();
  if (res.status === 429 && body.action === 'import') throw new ImportLimit();
  if (!res.ok) throw new Error('Profile update could not be verified.');
  return res.json();
}
export async function startSession(
  username: string,
  gameId: string,
): Promise<{ seed: string; tier: number; challenge: string; untimed: boolean; reduced: boolean }> {
  const reduced = gameId === 'pack-and-fold' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return profileRequest(username, { action: 'begin', gameId, reduced });
}
export async function importLocal(username: string, records: PlayRecord[]) {
  for (let i = 0; i < records.length; i += 100)
    await profileRequest(username, {
      action: 'import',
      records: records.slice(i, i + 100).map(({ proof, synced, ...record }) => record),
    });
}
export function guestTraining(progress: UserProgress, day = utcDay()): UserProgress {
  if (progress.username || progress.training?.day === day) return progress;
  const ids = curate(computeFcrProfile(progress.records), progress.preferences, progress.training?.ids);
  const next = { ...progress, training: { day, ids } };
  saveProgress(next);
  return next;
}

export async function resetCloudProfile(username: string): Promise<boolean> {
  try {
    const res = await sessionFetch(`/api/profile?username=${encodeURIComponent(username)}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(username: string): Promise<LeaderboardEntry[]> {
  const res = await sessionFetch('/api/leaderboard?username=' + encodeURIComponent(username), { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load leaderboard');
  }
  return (data.entries ?? []) as LeaderboardEntry[];
}
