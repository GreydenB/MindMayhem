import { BrainProfile, LeaderboardEntry, PlayRecord, UserProgress } from '../types/game';

const ACTIVE_USER_KEY = 'mindmayhem_active_user_v2';
const PROFILE_PREFIX = 'mindmayhem_profile_v2:';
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
      records: Array.isArray(parsed.records) ? parsed.records : [],
      gameTiers:
        parsed.gameTiers && typeof parsed.gameTiers === 'object' ? parsed.gameTiers : {},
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
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load profile');
  }
  return data as CloudProfileResponse;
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
