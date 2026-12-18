import { migrateGameId, migrateRecords, migrateTiers } from './migration.js';
import { curate, preferences } from './training.js';
import { computeFcrProfile, utcDay } from './scoring.js';
import type { LeaderboardEntry, PlayRecord, UserProgress } from '../types/game';

const ACTIVE_USER_KEY = 'mindmayhem_active_user_v2';
const PROFILE_PREFIX = 'mindmayhem_profile_v2:';
const TUTORIAL_PREFIX = 'mindmayhem_tutorials_v1:';
const LEGACY_KEY_V2 = 'mindmayhem_progress_v2';
const LEGACY_KEY_V1 = 'mindmayhem_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  username: null,
  displayName: null,
  records: [],
  gameTiers: {},
  soundEnabled: true,
  dailyGoal: 5,
  preferences: [],
};

export function normalizeUsernameLocal(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, '_');
  if (!/^[a-z0-9_-]{2,24}$/.test(cleaned)) return null;
  return cleaned;
}

export function getActiveUsername(): string | null {
  try {
    return localStorage.getItem(ACTIVE_USER_KEY);
  } catch {
    return null;
  }
}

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

export function hasSeenTutorial(username: string | null, gameId: string): boolean {
  const canonical = migrateGameId(gameId);
  try {
    const raw = localStorage.getItem(tutorialKeyFor(username));
    if (!raw) return false;
    const seen = JSON.parse(raw) as unknown;
    return Array.isArray(seen) && seen.map((id) => migrateGameId(String(id))).includes(canonical);
  } catch {
    return false;
  }
}

export function markTutorialSeen(username: string | null, gameId: string): void {
  const canonical = migrateGameId(gameId);
  try {
    const raw = localStorage.getItem(tutorialKeyFor(username));
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    const next = new Set(Array.isArray(list) ? list.map((id) => migrateGameId(String(id))) : []);
    next.add(canonical);
    localStorage.setItem(tutorialKeyFor(username), JSON.stringify([...next]));
  } catch {
    // ignore storage errors
  }
}

export function clearTutorials(username: string | null): void {
  try {
    localStorage.removeItem(tutorialKeyFor(username));
  } catch {
    // ignore
  }
}

export function loadProgress(usernameOverride?: string | null): UserProgress {
  const username = usernameOverride !== undefined ? usernameOverride : getActiveUsername();
  try {
    const raw =
      localStorage.getItem(keyFor(username)) ??
      (!username ? (localStorage.getItem(LEGACY_KEY_V2) ?? localStorage.getItem(LEGACY_KEY_V1)) : null);
    if (!raw) return { ...DEFAULT_PROGRESS, username, displayName: username };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      username,
      preferences: preferences(parsed.preferences),
      training: parsed.training,
      preferencesPending: parsed.preferencesPending,
      displayName: parsed.displayName ?? username,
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

export function appendRecord(progress: UserProgress, record: PlayRecord, nextTier: number): UserProgress {
  const next: UserProgress = {
    ...progress,
    records: [...progress.records, record],
    gameTiers: {
      ...progress.gameTiers,
      [record.gameId]: nextTier,
    },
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
  mode?: 'restore' | 'transfer',
): Promise<UserProgress & { isNew: boolean }> {
  const res = await fetch(
    '/api/profile?username=' + encodeURIComponent(rawUsername) + (mode ? '&' + mode + '=1' : ''),
    { cache: 'no-store' },
  );
  if (res.status === 404) throw new MissingProfile();
  if (!res.ok) throw new Error('Profile sync is unavailable. Your saved games are safe.');
  const data = await res.json();
  return {
    ...data,
    records: migrateRecords(data.records).map((r) => ({ ...r, synced: true })),
    gameTiers: migrateTiers(data.gameTiers),
    preferences: preferences(data.preferences),
    dailyGoal: 5,
  };
}
export async function profileRequest(username: string, body: Record<string, unknown>) {
  const res = await fetch('/api/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({ username, ...body }),
  });
  if (!res.ok) throw new Error('Profile update could not be verified.');
  return res.json();
}
export async function startSession(
  username: string,
  gameId: string,
): Promise<{ seed: string; tier: number }> {
  return profileRequest(username, { action: 'begin', gameId });
}
export async function importLocal(username: string, records: PlayRecord[]) {
  for (let i = 0; i < records.length; i += 100)
    await profileRequest(username, {
      action: 'import',
      records: records.slice(i, i + 100),
      more: i + 100 < records.length,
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
    const res = await fetch(`/api/profile?username=${encodeURIComponent(username)}`, {
      method: 'DELETE',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const res = await fetch('/api/leaderboard');
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load leaderboard');
  }
  return (data.entries ?? []) as LeaderboardEntry[];
}
