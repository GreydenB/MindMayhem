import { categoriesOf, CATEGORIES, GAMES } from '../engine/categories.js';
import type { CognitiveCategory, GameSessionOutput } from '../types/game';
import { random, CURRENT_RULES_VERSION as rulesVersion } from './engine.js';
const scoringVersion = 1;
export const version = rulesVersion + '.' + scoringVersion;
export type Slot = { category: CognitiveCategory; id: string; level: number; seed: string; target: number };
export type Manifest = { date: string; rulesVersion: number; scoringVersion: number; slots: Slot[] };
// Each entry marks the last rule change that invalidated earlier input logs.
const minimumRules: Record<string, number> = {
  parallax: 6,
  kiln: 6,
  stormwatch: 6,
  wildframe: 7,
  reasonable: 5,
  'polar-drift': 5,
  'plot-line': 5,
  vanguard: 5,
  'pirates-journey': 4,
  'sous-chef': 5,
  'breaker-box': 5,
  shapesmith: 5,
  'stray-dispatch': 7,
  oddity: 5,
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
  parallax: [1, 9, 1000],
  kiln: [1, 8, 1000],
  stormwatch: [1, 9, 1000],
  wildframe: [1, 8, 1000],
  janus: [2, 6, 2050], // Janus
  crosswire: [2, 7, 2300], // Crosswire
  'split-axis': [2, 6, 2100], // Flight Control
  windward: [2, 6, 2100], // Beacon Rush
  vanguard: [2, 7, 2200], // Race Line
  'snap-twin': [2, 7, 1900], // Snap Twin
  'split-even': [1, 5, 1320], // Galactic Survey
  'shadow-trail': [1, 5, 1600], // Time Rift
  'wake-memory': [2, 6, 1490], // Alchemist's Shelf
  'marsh-hop': [1, 5, 1140], // Ghost Trail
  monolith: [1, 5, 1950], // Summit
  'sous-chef': [1, 4, 1100], // Wooden Memory
  'low-tide': [2, 6, 1060], // Anatomy Lab
  'bellhop-tally': [1, 5, 1000], // Sleight of Mind
  'polar-drift': [1, 4, 1170], // Tea Cups
  'stray-dispatch': [1, 4, 980], // Message Match
  'plot-line': [1, 5, 1300], // Order Up
  'breaker-box': [1, 6, 1250], // Waterworks
  shapesmith: [2, 6, 1112], // Shapesmith
  'pirates-journey': [1, 5, 1160], // Jester's Gambit
  reasonable: [1, 6, 1050], // Rune Forge
  constellations: [2, 6, 1224], // Wired
  'train-of-thought': [2, 6, 1150], // Equilibrium
  'pond-watch': [2, 7, 1120], // Cargo Relay
  'steam-and-pour': [2, 7, 1120], // Power Grid
  oddity: [1, 4, 1650], // Oddity
  'tricks-recall': [1, 5, 2600], // Tricks Recall
  'pack-and-fold': [1, 5, 1950], // Folded Kingdom
  checkmate: [1, 6, 980], // Checkmate
};
export const dailyZone = 'America/Chicago';
// Keep the Central rotation separate from the old UTC manifests, checkpoints and seeds.
export const editionKey = (date: string) => date + '@central';
export const dailyCategories = CATEGORIES.filter((category) => category.id !== 'strategy');
const dailyGames = GAMES.filter(
  (game) =>
    game.implemented &&
    !game.persistent &&
    !categoriesOf(game).includes('strategy') &&
    Object.hasOwn(scale, game.id),
);
export function manifest(date: string): Manifest {
  const edition = editionKey(date);
  const used = new Set<string>();
  const categories = random(edition + '|categories').shuffle(dailyCategories).slice(0, 5);
  const slots = categories.map(({ id: category }) => {
    const ids = dailyGames.filter((g) => categoriesOf(g).includes(category) && !used.has(g.id))
      .map((g) => g.id)
      .sort();
    const key = edition + '|' + category + '|';
    const id = random(key + 'selection').pick(ids);
    used.add(id);
    const [lo, hi, target] = scale[id];
    const level = lo + random(key + id + '|difficulty').int(hi - lo + 1);
    return { category, id, level, seed: key + id + '|puzzle', target };
  });
  return { date, rulesVersion, scoringVersion, slots };
}
export function normalize(slot: Slot, result: GameSessionOutput) {
  const factor = Math.min(1, Math.max(0, result.accuracy));
  return Math.round(Math.min(1, Math.max(0, result.score / slot.target)) * (70 + 30 * factor));
}
export type Outcome = { raw: number; points: number; accuracy: number; summary: string };
export type Entry = Omit<Slot, 'seed'> & {
  version: string;
  guestSeed?: string;
  started: boolean;
  outcome: Outcome | null;
};
export type Day = {
  date: string;
  now: number;
  reset: number;
  version: string;
  slots: Entry[];
  streak: number;
  leaders: { username: string; total: number }[];
};
