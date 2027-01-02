import { categoriesOf, CATEGORIES, GAMES } from '../engine/categories.js';
import type { AvatarId } from '../engine/avatars';
import type { CognitiveCategory, GameSessionOutput } from '../types/game';
import { random, DAILY_PROGRESSION_VERSION, CURRENT_RULES_VERSION as rulesVersion } from './engine.js';
const scoringVersion = 1;
export const version = rulesVersion + '.' + scoringVersion;
export type Slot = { category: CognitiveCategory; id: string; level: number; seed: string; target: number };
export type Manifest = { date: string; rulesVersion: number; scoringVersion: number; slots: Slot[] };
// Each entry marks the last rule change that invalidated earlier input logs.
const minimumRules: Record<string, number> = {
  'tricks-recall': 11,
  'shadow-trail': 11,
  monolith: 11,
  'low-tide': 11,
  'pond-watch': 11,
  'snap-twin': 11,
  'split-even': 11,
  'wake-memory': 11,
  constellations: 11,
  windward: 11,
  crosswire: 11,
  janus: 11,
  parallax: 11,
  'pack-and-fold': 11,
  'marsh-hop': 11,
  kiln: 11,
  stormwatch: 6,
  wildframe: 11,
  reasonable: 5,
  'polar-drift': 5,
  'plot-line': 11,
  vanguard: 11,
  'pirates-journey': 11,
  'sous-chef': 11,
  'breaker-box': 11,
  shapesmith: 5,
  'stray-dispatch': 11,
  oddity: 11,
  'bellhop-tally': 11,
};
export function canReplay(m: Manifest, game: string) {
  return (
    m.scoringVersion === scoringVersion &&
    Number.isInteger(m.rulesVersion) &&
    m.rulesVersion >= (minimumRules[game] ?? 1) &&
    m.rulesVersion <= rulesVersion
  );
}
// Inclusive supported tiers and raw points for full daily credit. Frozen in each manifest.
export const scale: Record<string, [number, number, number]> = {
  parallax: [1, 10, 1000],
  kiln: [1, 10, 1000],
  stormwatch: [1, 10, 1000],
  wildframe: [1, 10, 880],
  janus: [1, 10, 1300], // Janus
  crosswire: [1, 10, 1550], // Crosswire
  'split-axis': [1, 10, 1950], // Flight Control
  windward: [1, 10, 1800], // Beacon Rush
  vanguard: [1, 10, 1950], // Race Line
  'snap-twin': [1, 10, 1550], // Snap Twin
  'split-even': [1, 10, 1600], // Galactic Survey
  'shadow-trail': [1, 10, 1750], // Time Rift
  'wake-memory': [1, 10, 1300], // Alchemist's Shelf
  'marsh-hop': [1, 10, 1140], // Ghost Trail
  monolith: [1, 10, 1950], // Summit
  'sous-chef': [1, 10, 1150], // Wooden Memory
  'low-tide': [1, 10, 1060], // Anatomy Lab
  'bellhop-tally': [1, 10, 990], // Sleight of Mind
  'polar-drift': [1, 10, 1170], // Tea Cups
  'stray-dispatch': [1, 10, 960], // Message Match
  'plot-line': [1, 10, 1300], // Order Up
  'breaker-box': [1, 10, 1250], // Waterworks
  shapesmith: [1, 10, 1112], // Shapesmith
  'pirates-journey': [1, 10, 1160], // Jester's Gambit
  reasonable: [1, 10, 1050], // Rune Forge
  constellations: [1, 10, 1224], // Wired
  'train-of-thought': [1, 10, 1150], // Equilibrium
  'pond-watch': [1, 10, 1120], // Cargo Relay
  'steam-and-pour': [1, 10, 1120], // Power Grid
  oddity: [1, 10, 3250], // Oddity
  'tricks-recall': [1, 10, 2500], // Tricks Recall
  'pack-and-fold': [1, 10, 2100], // Folded Kingdom
  checkmate: [1, 10, 980], // Checkmate
};
export const dailyZone = 'America/Chicago';
// Keep the five titles when reopening the day. Only the attempts and puzzles reset.
const rotationKey = (date: string) => date + '@central-balanced';
// This is a one-time reset. Future rules updates should keep this key.
export const editionKey = (date: string) => rotationKey(date) + '-progressive';
export const dailyCategories = CATEGORIES.filter((category) => category.id !== 'strategy');
const dailyGames = GAMES.filter(
  (game) =>
    game.implemented &&
    !game.persistent &&
    !categoriesOf(game).includes('strategy') &&
    Object.hasOwn(scale, game.id),
);
export function manifest(date: string): Manifest {
  const rotation = rotationKey(date);
  const used = new Set<string>();
  const categories = random(rotation + '|categories').shuffle(dailyCategories).slice(0, 5);
  const slots = categories.map(({ id: category }) => {
    const ids = dailyGames.filter((g) => categoriesOf(g).includes(category) && !used.has(g.id))
      .map((g) => g.id)
      .sort();
    const id = random(rotation + '|' + category + '|selection').pick(ids);
    used.add(id);
    const seed = [editionKey(date), category, id, 'puzzle'].join('|');
    return { category, id, level: 1, seed, target: scale[id][2] };
  });
  // Each game starts fresh. Its own rounds determine progression, regardless of slot.
  return { date, rulesVersion, scoringVersion, slots };
}
export function normalize(slot: Slot, result: GameSessionOutput) {
  const factor = Math.min(1, Math.max(0, result.accuracy));
  return Math.round(Math.min(1, Math.max(0, result.score / slot.target)) * (70 + 30 * factor));
}
export type Outcome = Pick<GameSessionOutput, 'accuracy' | 'answers' | 'summary'> & { raw: number; points: number };
export function dailyOutcome(slot: Slot, result: GameSessionOutput): Outcome {
  return {
    raw: result.score,
    points: normalize(slot, result),
    accuracy: result.accuracy,
    answers: result.answers,
    summary: result.summary,
  };
}
export type Entry = Omit<Slot, 'seed'> & {
  version: string;
  guestSeed?: string;
  started: boolean;
  outcome: Outcome | null;
};
export function hasDailyProgression(entry: Entry) {
  return Number(entry.version.split('.')[0]) >= DAILY_PROGRESSION_VERSION;
}
export type Day = {
  date: string;
  now: number;
  reset: number;
  version: string;
  slots: Entry[];
  streak: number;
  leaders: { username: string; total: number; avatar: AvatarId }[];
  comparison?: { count: number; mean: number; deviation: number; rank: number; tied: number };
};
