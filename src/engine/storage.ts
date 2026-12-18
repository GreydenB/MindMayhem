import { GAME_MAP } from './categories';
import { BrainProfile, LeaderboardEntry, PlayRecord, UserProgress } from '../types/game';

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
};

const LEGACY_GAME_ID_MAP: Record<string, string> = {
  'fuse-clues': 'breaker-box',
  masterpiece: 'shapesmith',
  'organic-order': 'plot-line',
  'pet-detective': 'stray-dispatch',
  'pirate-passage': 'pirates-journey',
  'ruled-out': 'reasonable',
  'penguin-rally': 'polar-drift',
  'river-ranger': 'wake-memory',
  'speed-match': 'snap-twin',
  'speed-pack': 'pack-and-fold',
  'splitting-seeds': 'split-even',
  'cognition-kitchen': 'sous-chef',
  'follow-that-frog': 'marsh-hop',
  'memory-match': 'shadow-trail',
  'memory-matrix': 'tricks-recall',
  'memory-serves': 'bellhop-tally',
  'tidal-treasures': 'low-tide',
  'whats-my-name': 'roll-call',
  'lost-in-migration': 'vanguard',
  'playing-koi': 'pond-watch',
  skyrise: 'monolith',
  'star-search': 'oddity',
  'trouble-brewing': 'steam-and-pour',
  'brain-shift': 'janus',
  'color-match': 'crosswire',
  disillusion: 'split-axis',
  'even-flow': 'windward',
  'space-trace': 'constellations',
};

export function migrateGameId(id: string): string {
  return LEGACY_GAME_ID_MAP[id] ?? id;
}

function migrateRecords(records: PlayRecord[]): PlayRecord[] {
  return records
    .map((r) => ({ ...r, gameId: migrateGameId(r.gameId) }))
    .filter((r) => Object.hasOwn(GAME_MAP, r.gameId));
}

function migrateTiers(tiers: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(tiers)) {
    const nk = migrateGameId(k);
    if (!Object.hasOwn(GAME_MAP, nk)) continue;
    out[nk] = Math.max(out[nk] ?? 1, v);
  }
  return out;
}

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
      (!username ? localStorage.getItem(LEGACY_KEY_V2) ?? localStorage.getItem(LEGACY_KEY_V1) : null);
    if (!raw) return { ...DEFAULT_PROGRESS, username, displayName: username };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      username: parsed.username ?? username,
      displayName: parsed.displayName ?? username,
      records: Array.isArray(parsed.records) ? migrateRecords(parsed.records) : [],
      gameTiers:
        parsed.gameTiers && typeof parsed.gameTiers === 'object'
          ? migrateTiers(parsed.gameTiers)
          : {},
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

export function appendRecord(
  progress: UserProgress,
  record: PlayRecord,
  nextTier: number
): UserProgress {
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

export interface CloudProfileResponse {
  isNew: boolean;
  username: string;
  displayName: string;
  gameTiers: Record<string, number>;
  overallCpi: number | null;
  brainQuotient: number | null;
  totalPlays: number;
  soundEnabled: boolean;
  records: PlayRecord[];
}

export async function fetchCloudProfile(rawUsername: string): Promise<CloudProfileResponse> {
  const res = await fetch(`/api/profile?username=${encodeURIComponent(rawUsername)}`);
  const data = (await res.json()) as CloudProfileResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load profile');
  }
  return {
    ...data,
    records: migrateRecords(data.records ?? []),
    gameTiers: migrateTiers(data.gameTiers ?? {}),
  };
}

export async function pushCloudSync(
  progress: UserProgress,
  profile: BrainProfile,
  newRecord?: PlayRecord,
  batchRecords?: PlayRecord[]
): Promise<boolean> {
  if (!progress.username) return false;
  const categoryCpis: Record<string, number | null> = {};
  for (const [k, v] of Object.entries(profile.categories)) {
    categoryCpis[k] = v.cpi;
  }

  try {
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: progress.username,
        displayName: progress.displayName ?? progress.username,
        gameTiers: progress.gameTiers,
        overallCpi: profile.overallCpi,
        brainQuotient: profile.brainQuotient,
        categoryCpis,
        totalPlays: progress.records.length,
        soundEnabled: progress.soundEnabled,
        record: newRecord,
        records: batchRecords,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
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
