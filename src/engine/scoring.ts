import { CATEGORIES, GAME_MAP, GAMES, categoriesOf } from './categories.js';
import { FcrProfile, CognitiveCategory, GameMeta, GameSessionOutput, PlayRecord } from '../types/game';
import { masteryTier, MAX_TIER } from './tiers.js';

export const formatAccuracy = (fraction: number) => Math.round(fraction * 1000) / 10 + '%';

// Fixed-length games can run out of available points before the normal
// promotion curve ends. Reserve some headroom even for the final promotion.
const finalTargets: Record<string, number> = {
  'stray-dispatch': 1200,
  shapesmith: 1100,
  'pirates-journey': 1090,
  reasonable: 1050,
  checkmate: 1060,
  'polar-drift': 1100,
  'marsh-hop': 1070,
  'bellhop-tally': 980,
  'low-tide': 1000,
  'pond-watch': 1080,
  'train-of-thought': 1100,
  'steam-and-pour': 1100,
};

export function tierAccuracyTarget(game: GameMeta, tier: number) {
  if (game.id === 'wildframe') return 0; // Merit already includes decision quality.
  if (tier <= 2 && game.id === 'pond-watch') return 0.75;
  if (tier <= 3 && ['pirates-journey', 'stray-dispatch'].includes(game.id)) return 0.75;
  return 0.78;
}

export function tierScoreTarget(game: GameMeta, tier: number) {
  const step = masteryTier(tier) - 1;
  if (step < 3 && game.id === 'stray-dispatch') return 660 + 30 * step;
  if (step < 3 && game.id === 'pirates-journey') return 720 + 35 * step;
  if (step < 2 && game.id === 'pond-watch') return 740 + 20 * step;
  if (game.id === 'wildframe') return [550, 590, 630, 670, 710, 740, 770, 800, 830, 860][step];
  if (game.category === 'strategy')
    return Math.round(game.benchmarkScore * (0.82 + step * 0.03));
  const start = game.benchmarkScore * 0.8;
  const final = finalTargets[game.id];
  return final
    ? Math.round(start + (final - start) * Math.min(1, step / (MAX_TIER - 2)))
    : Math.ceil((game.benchmarkScore * 80 * (100 + step * 8)) / 10000);
}

export function evaluateNextTier(
  currentTier: number,
  output: GameSessionOutput,
  game: GameMeta,
): { nextTier: number; delta: 0 | 1 } {
  const tier = masteryTier(currentTier);
  const qualified = game.id === 'expedition'
    ? output.expeditionTier === tier + 1
    : output.completed ?? (output.accuracy >= tierAccuracyTarget(game, tier) && output.score >= tierScoreTarget(game, tier));
  return qualified && tier < MAX_TIER ? { nextTier: tier + 1, delta: 1 } : { nextTier: tier, delta: 0 };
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
  const difficulty = clamp((record.tierPlayed - 1) / (MAX_TIER - 1));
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
