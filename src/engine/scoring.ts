import { CATEGORIES, GAME_MAP, GAMES, categoriesOf } from './categories.js';
import { FcrProfile, CognitiveCategory, GameMeta, GameSessionOutput, PlayRecord } from '../types/game';

export function tierScoreTarget(game: GameMeta, tier: number) {
  // Strategy games have bounded scores, so an optimal session can always advance.
  if (game.category === 'strategy')
    return Math.round(game.benchmarkScore * (0.82 + Math.min(9, tier - 1) * 0.03));
  return game.benchmarkScore * (1 + (tier - 1) * 0.08) * 0.8;
}

export function evaluateNextTier(
  currentTier: number,
  output: GameSessionOutput,
  game: GameMeta,
): { nextTier: number; delta: -1 | 0 | 1 } {
  if (game.id === 'expedition') {
    const promoted = output.expeditionTier === currentTier + 1;
    return { nextTier: promoted ? currentTier + 1 : currentTier, delta: promoted ? 1 : 0 };
  }
  if (output.accuracy >= 0.78 && output.score >= tierScoreTarget(game, currentTier)) {
    return { nextTier: currentTier + 1, delta: 1 };
  }
  if (output.accuracy < 0.45 && currentTier > 1) {
    return { nextTier: currentTier - 1, delta: -1 };
  }
  return { nextTier: currentTier, delta: 0 };
}

// Each benchmark is for one whole game (a timed run, a fixed set of puzzles,
// or a campaign). No extra credit for time spent or number of actions.
export const DAY = 86400000;
export const utcDay = (time = Date.now()) => Math.floor(time / DAY);
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function sessionFcr(
  record: Pick<PlayRecord, 'gameId' | 'rawScore' | 'accuracy' | 'tierPlayed' | 'summary' | 'completed'>,
) {
  const game = GAME_MAP[record.gameId];
  const accuracy = clamp(record.accuracy);
  const ratio = Math.max(0, record.rawScore) / game.benchmarkScore;
  const points = 0.85 * clamp(ratio) + 0.15 * clamp((ratio - 1) / 0.6);
  const difficulty = clamp((record.tierPlayed - 1) / 9);
  const completion =
    game.id === 'expedition' && !(record.completed ?? record.summary?.startsWith('Aster Vale discovered'))
      ? 0.8
      : 1;
  return Math.round(1000 * (0.58 * points + 0.42 * accuracy) * (0.8 + 0.2 * difficulty) * completion);
}

type Samples = { recent: number[]; count: number; best: number };
function rate(s: Samples) {
  const ordered = [...s.recent].sort((a, b) => a - b);
  // A lone spike has limited leverage even when it is the newest result.
  const median = ordered[Math.floor((ordered.length - 1) / 2)];
  let total = 0,
    weights = 0;
  for (const [i, value] of s.recent.entries()) {
    const weight = 1 + i * 0.18;
    const bounded = Math.max(median - 130, Math.min(median + 130, value));
    total += weight * bounded;
    weights += weight;
  }
  return { fcr: Math.round(total / weights), weight: Math.min(1, s.count / 4), plays: s.count, best: s.best };
}
type Rating = ReturnType<typeof rate>;
type Games = Record<string, Rating>;
function aggregate(games: Games, category?: CognitiveCategory) {
  let points = 0,
    mass = 0;
  for (const [id, game] of Object.entries(games)) {
    const tags = categoriesOf(GAME_MAP[id]);
    if (category && !tags.includes(category)) continue;
    const weight = game.weight / (category ? tags.length : 1);
    mass += weight;
    points += weight * game.fcr;
  }
  return mass ? Math.round(points / mass) : null;
}
export function computeFcrProfile(records: PlayRecord[], now = Date.now()): FcrProfile {
  const sorted = [...new Map(records.map((r) => [r.id, r])).values()]
    .filter((r) => Object.hasOwn(GAME_MAP, r.gameId) && utcDay(r.timestamp) <= utcDay(now))
    .sort((a, b) => a.timestamp - b.timestamp || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const games: Games = {},
    samples = new Map<string, Samples>();
  const history: FcrProfile['history'] = [];
  const today = utcDay(now);
  let todayPlays = 0;
  for (const [index, r] of sorted.entries()) {
    const day = utcDay(r.timestamp);
    if (day === today) todayPlays++;
    const s = samples.get(r.gameId) ?? { recent: [], count: 0, best: 0 };
    const value = sessionFcr(r);
    s.count++;
    s.best = Math.max(s.best, value);
    s.recent.push(value);
    if (s.recent.length > 9) s.recent.shift();
    samples.set(r.gameId, s);
    games[r.gameId] = rate(s);
    if (sorted[index + 1] && utcDay(sorted[index + 1].timestamp) === day) continue;
    history.push({
      day,
      overall: aggregate(games)!,
      categories: Object.fromEntries(CATEGORIES.map((c) => [c.id, aggregate(games, c.id)])),
    });
  }
  const categories = {} as FcrProfile['categories'];
  for (const cat of CATEGORIES) {
    const members = GAMES.filter((g) => categoriesOf(g).includes(cat.id));
    const played = members.filter((g) => games[g.id]);
    categories[cat.id] = {
      category: cat.id,
      fcr: aggregate(games, cat.id),
      gamesPlayed: played.reduce((n, g) => n + games[g.id].plays, 0),
      uniqueGamesPlayed: played.length,
      totalGames: members.length,
    };
  }
  let streakDays = 0;
  let day = history.at(-1)?.day ?? 0;
  if (day >= today - 1)
    for (let i = history.length - 1; i >= 0 && history[i].day === day; i--, day--) streakDays++;
  return {
    overallFcr: aggregate(games),
    games,
    history,
    categories,
    totalPlays: sorted.length,
    todayPlays,
    streakDays,
  };
}
export function change(profile: FcrProfile, days: number, category?: CognitiveCategory, today = utcDay()) {
  const now = category ? profile.categories[category].fcr : profile.overallFcr;
  for (let i = profile.history.length - 1; i >= 0; i--) {
    const p = profile.history[i];
    if (p.day > today - days) continue;
    const before = category ? p.categories[category] : p.overall;
    return before == null || now == null ? null : now - before;
  }
  return null;
}
