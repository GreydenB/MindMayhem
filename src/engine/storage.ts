import { PlayRecord, UserProgress } from '../types/game';

const STORAGE_KEY = 'mindmayhem_progress_v2';

const DEFAULT_PROGRESS: UserProgress = {
  records: [],
  gameTiers: {},
  soundEnabled: true,
  dailyGoal: 5,
};

export function loadProgress(): UserProgress {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('mindmayhem_progress_v1');
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      records: Array.isArray(parsed.records) ? parsed.records : [],
      gameTiers:
        parsed.gameTiers && typeof parsed.gameTiers === 'object' ? parsed.gameTiers : {},
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      dailyGoal: typeof parsed.dailyGoal === 'number' ? parsed.dailyGoal : 5,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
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

export function clearProgress(): UserProgress {
  const next = { ...DEFAULT_PROGRESS, records: [], gameTiers: {} };
  saveProgress(next);
  return next;
}
