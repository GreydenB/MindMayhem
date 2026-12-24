import { GAME_MAP } from './categories.js';
import { sessionFcr } from './scoring.js';
import { masteryTier } from './tiers.js';
import type { PlayRecord } from '../types/game';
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

// Include historical names in database counts only for games still in the catalog.
export const recordGameIds = [...Object.keys(GAME_MAP), ...Object.keys(LEGACY_GAME_ID_MAP)];

export function migrateGameId(id: string): string {
  return Object.hasOwn(LEGACY_GAME_ID_MAP, id) ? LEGACY_GAME_ID_MAP[id] : id;
}

export function migrateRecords(records: PlayRecord[]): PlayRecord[] {
  const byId = new Map<string, PlayRecord>();
  for (const raw of records) {
    if (!raw || typeof raw.gameId !== 'string' || !Number.isFinite(raw.timestamp)) continue;
    const gameId = migrateGameId(raw.gameId);
    if (!Object.hasOwn(GAME_MAP, gameId)) continue;
    const game = GAME_MAP[gameId];
    const accuracy = Number.isFinite(raw.accuracy) ? Math.max(0, Math.min(raw.accuracy, 1)) : 0;
    const tierPlayed = Number.isSafeInteger(raw.tierPlayed) && raw.tierPlayed > 0 ? raw.tierPlayed : 1;
    const record: PlayRecord = {
      id: raw.id || gameId + '-' + raw.timestamp,
      gameId,
      category: game.category,
      timestamp: raw.timestamp,
      rawScore: Number.isFinite(raw.rawScore) ? raw.rawScore : 0,
      accuracy,
      levelReached: raw.levelReached ?? tierPlayed,
      tierPlayed,
      avgResponseMs: raw.avgResponseMs,
      summary: typeof raw.summary === 'string' ? raw.summary : '',
      fcr: 0,
      proof: raw.proof,
      completed: raw.completed,
      synced: raw.synced,
    };
    record.fcr = sessionFcr(record);
    byId.set(record.id, record);
  }
  return [...byId.values()];
}
export function migrateTiers(tiers: Record<string, number>) {
  const next: Record<string, number> = {};
  for (const [id, value] of Object.entries(tiers)) {
    const key = migrateGameId(id);
    if (Object.hasOwn(GAME_MAP, key) && Number.isSafeInteger(value) && value >= 1)
      next[key] = Math.max(next[key] ?? 1, masteryTier(value));
  }
  return next;
}
