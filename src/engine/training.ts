import { GAMES, CATEGORIES, categoriesOf } from './categories.js';
import { random } from '../play/engine.js';
import type { CognitiveCategory, FcrProfile, GameMeta } from '../types/game';

export function preferences(value: unknown): CognitiveCategory[] {
  return CATEGORIES.map((c) => c.id).filter((id) => Array.isArray(value) && value.includes(id));
}

export function featuredGames(day: number, library: GameMeta[] = GAMES) {
  const games = library.filter((g) => g.implemented).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const order = (d: number) => random('featured|' + d).shuffle(games);
  const today = order(day);
  if (day % 2 === 0) return today.slice(0, 3);
  // Even dates are anchors. Odd dates can avoid both adjacent showcases
  // without consulting any user's history or recursively generating a calendar.
  const neighbors = new Set([...order(day - 1).slice(0, 3), ...order(day + 1).slice(0, 3)]);
  return today.sort((a, b) => Number(neighbors.has(a)) - Number(neighbors.has(b))).slice(0, 3);
}

function weighted<T>(pool: T[], weight: (item: T) => number, draw: () => number) {
  const weights = pool.map(weight);
  let sum = draw() * weights.reduce((n, v) => n + v, 0);
  return pool[weights.findIndex((w) => (sum -= w) < 0)] ?? pool[pool.length - 1];
}

export function curate(
  profile: FcrProfile,
  focus: CognitiveCategory[],
  previous: string[] = [],
  draw = Math.random,
) {
  const eligible = GAMES.filter((g) => g.implemented && !g.persistent);
  const fresh = eligible.filter((g) => !previous.includes(g.id));
  const pool = fresh.length >= 5 ? fresh : eligible;
  const picked: string[] = [];
  const coverage = new Map<CognitiveCategory, number>();
  const hits = (c: CognitiveCategory) => coverage.get(c) ?? 0;
  const all = CATEGORIES.map((c) => c.id);
  const weakness = (score: number | null) => (score == null ? 1 : 1 + 2 * (1 - score / 1000));
  while (picked.length < 5 && pool.length) {
    const available = all.filter((id) => pool.some((g) => categoriesOf(g).includes(id)));
    const targets = picked.length < 3 ? available.filter((c) => focus.includes(c)) : [];
    const goals = targets.length ? targets : available;
    const min = Math.min(...goals.map(hits));
    const goal = weighted(
      goals.filter((c) => hits(c) === min),
      (c) => weakness(profile.categories[c].fcr),
      draw,
    );
    const options = pool.filter((g) => categoriesOf(g).includes(goal));
    const game = weighted(
      options,
      (g) =>
        weakness(profile.games[g.id]?.fcr ?? null) / (1 + categoriesOf(g).reduce((n, c) => n + hits(c), 0)),
      draw,
    );
    picked.push(game.id);
    pool.splice(pool.indexOf(game), 1);
    for (const c of categoriesOf(game)) coverage.set(c, hits(c) + 1);
  }
  return picked;
}
