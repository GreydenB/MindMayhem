import type { Rules } from './engine.js';
import type { GameMeta } from '../types/game';
import { rules as Janus } from './rules/Janus.js';
import { rules as Crosswire } from './rules/Crosswire.js';
import { rules as FlightControl } from './rules/FlightControl.js';
import { rules as BeaconRush } from './rules/BeaconRush.js';
import { rules as RaceLine } from './rules/RaceLine.js';
import { rules as SnapTwin } from './rules/SnapTwin.js';
import { rules as GalacticSurvey } from './rules/GalacticSurvey.js';
import { rules as TimeRift } from './rules/TimeRift.js';
import { rules as Alchemist } from './rules/Alchemist.js';
import { rules as GhostTrail } from './rules/GhostTrail.js';
import { rules as Summit } from './rules/Summit.js';
import { rules as WoodenMemory } from './rules/WoodenMemory.js';
import { rules as AnatomyLab } from './rules/AnatomyLab.js';
import { rules as Sleight } from './rules/Sleight.js';
import { rules as TeaCups } from './rules/TeaCups.js';
import { rules as MessageMatch } from './rules/MessageMatch.js';
import { rules as OrderUp } from './rules/OrderUp.js';
import { rules as Waterworks } from './rules/Waterworks.js';
import { rules as Shapesmith } from './rules/Shapesmith.js';
import { rules as Jester } from './rules/Jester.js';
import { rules as RuneForge } from './rules/RuneForge.js';
import { rules as Wired } from './rules/Wired.js';
import { rules as Equilibrium } from './rules/Equilibrium.js';
import { rules as CargoRelay } from './rules/CargoRelay.js';
import { rules as PowerGrid } from './rules/PowerGrid.js';
import { rules as Oddity } from './rules/Oddity.js';
import { rules as Tricks } from './rules/Tricks.js';
import { rules as Kingdom } from './rules/Kingdom.js';
import { rules as Checkmate } from './rules/Checkmate.js';
import { rules as parallax } from './rules/Parallax.js';
import { rules as kiln } from './rules/Kiln.js';
import { rules as stormwatch } from './rules/Stormwatch.js';
import { rules as wildframe } from './rules/Wildframe.js';
// Heterogeneous state stays private to each rules object and its Run.
export const registry: Record<string, Rules<any>> = {
  parallax,
  kiln,
  stormwatch,
  wildframe,
  janus: Janus,
  crosswire: Crosswire,
  'split-axis': FlightControl,
  windward: BeaconRush,
  vanguard: RaceLine,
  'snap-twin': SnapTwin,
  'split-even': GalacticSurvey,
  'shadow-trail': TimeRift,
  'wake-memory': Alchemist,
  'marsh-hop': GhostTrail,
  monolith: Summit,
  'sous-chef': WoodenMemory,
  'low-tide': AnatomyLab,
  'bellhop-tally': Sleight,
  'polar-drift': TeaCups,
  'stray-dispatch': MessageMatch,
  'plot-line': OrderUp,
  'breaker-box': Waterworks,
  shapesmith: Shapesmith,
  'pirates-journey': Jester,
  reasonable: RuneForge,
  constellations: Wired,
  'train-of-thought': Equilibrium,
  'pond-watch': CargoRelay,
  'steam-and-pour': PowerGrid,
  oddity: Oddity,
  'tricks-recall': Tricks,
  'pack-and-fold': Kingdom,
  checkmate: Checkmate,
};

export function trainingLength(game: GameMeta, untimed: boolean) {
  const rounds = registry[game.id]?.rounds;
  if (untimed && game.id === 'constellations') return '12 formations';
  return untimed && rounds ? rounds + ' rounds' : game.durationLabel;
}
