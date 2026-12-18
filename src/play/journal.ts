import type { GameSessionOutput } from '../types/game';
import { random } from './engine.js';

export const dayMs = 86400000;
const campaign = { days: 7, goal: 20, legSize: 4 };
const tutorial = { days: 2, goal: 10, legSize: 2 };
export const territory = [
  'Glasswater Bend',
  'Pine Narrows',
  'Copper Bluffs',
  'Silver Rapids',
  'Sun Gate',
  'Aster Vale',
];
const finds = [
  'a carved sun disk',
  'a drowned stone bridge',
  'a set of copper bells',
  'a star map',
  'a gate of blue glass',
];
export const weather = ['Fair skies', 'Driving rain', 'Bitter wind', 'Salmon run', 'Driftwood tide'];
export const conditions = [
  'Open water. Easy travel.',
  'Travel costs 1 extra energy.',
  'Travel costs 1 morale.',
  'Fishing yields 3 extra food.',
  'Collect 2 extra materials.',
];
export const resources = ['food', 'energy', 'materials', 'morale'] as const;
export type Journal = {
  practice?: true;
  seed: string;
  start: number;
  day: number;
  rev: number;
  actions: number;
  food: number;
  energy: number;
  materials: number;
  morale: number;
  distance: number;
  opportunityUsed: boolean;
  camps: number;
  canoe: boolean;
  boots: boolean;
  discoveries: string[];
  log: string[];
  claimed: boolean;
};
export function depart(
  start: number,
  rev = 1,
  seed = 'Glasswater · ' + new Date(start * dayMs).toISOString().slice(0, 10),
): Journal {
  return {
    seed,
    start,
    rev,
    day: 1,
    actions: 3,
    distance: 0,
    food: 7,
    energy: 8,
    materials: 3,
    morale: 8,
    opportunityUsed: false,
    camps: 0,
    canoe: false,
    boots: false,
    discoveries: [],
    claimed: false,
    log: ['Day 1 · Our compass points upriver toward Aster Vale.'],
  };
}
export function practiceJournal(seed = 'guide'): Journal {
  return { ...depart(0, 1, seed), practice: true };
}
export function routeFor(s: Journal) {
  return s.practice ? tutorial : campaign;
}
export function climate(s: Journal, day = s.day) {
  return random(s.seed + '|weather|' + day).int(weather.length);
}
export function complete(s: Journal) {
  return s.day === routeFor(s).days && !s.actions;
}
export function dawn(old: Journal, today: number): Journal {
  const { days } = routeFor(old);
  const target = Math.min(days + 1, today - old.start + 1);
  if (target <= old.day || complete(old)) return old;
  const s = { ...old, rev: old.rev + 1, log: [...old.log] };
  while (s.day < target) {
    if (s.day === days) {
      s.actions = 0;
      break;
    }
    s.day++;
    s.opportunityUsed = false;
    s.actions = 3;
    s.energy = Math.min(12, s.energy + 1 + 2 * s.camps);
    const hungry = !s.food;
    if (hungry) s.morale = Math.max(0, s.morale - 2);
    else s.food--;
    s.log.push(
      'Day ' +
        s.day +
        ' · ' +
        weather[climate(s)] +
        (hungry ? '. Empty stores cost 2 morale.' : '. Shared one ration.'),
    );
  }
  return s;
}
export const moves = [
  'explore',
  'survey',
  'food',
  'materials',
  'rest',
  'camp',
  'canoe',
  'boots',
  'opportunity',
] as const;
type Effect = Partial<Record<(typeof resources)[number], number>> & {
  note: string;
  distance?: number;
  done?: boolean;
};
const encounters: (Effect & { label: string })[] = [
  { label: 'Supply raft', note: 'Trade timber for a week of rations', materials: -2, food: 8, morale: 1 },
  {
    label: 'Windfall',
    note: 'Salvage fallen cedar before the river rises',
    energy: -3,
    materials: 6,
    food: 2,
  },
  { label: 'Lantern festival', note: 'Share rations with the river pilots', food: -2, morale: 5, energy: 4 },
  {
    label: 'Secret channel',
    note: 'Leave the marked route and take a shortcut',
    distance: 4,
    morale: -2,
    food: -2,
    energy: -2,
  },
  {
    label: 'Thermal spring',
    note: 'Spend a ration to soak in the hot springs',
    energy: 9,
    morale: 3,
    food: -1,
  },
  { label: 'Old ferry', note: 'Repair the ferry to cross the canyon', materials: -3, distance: 4 },
  { label: 'Canyon orchard', note: 'Gather fruit while the boughs are low', energy: -2, food: 6, morale: 3 },
];
export function encounter(s: Journal, day = s.day) {
  return random(s.seed + '|encounters').shuffle(encounters)[day - 1];
}
export type Move = (typeof moves)[number];
export const labels = [
  'Explore',
  'Survey',
  'Fish',
  'Gather wood',
  'Rest',
  'Build camp',
  'Research sail',
  'Research boots',
];
export function options(s: Journal) {
  const { days, goal, legSize } = routeFor(s);
  const w = climate(s);
  const land = Math.floor(s.distance / legSize);
  const rough = land === 2 || land === 4;
  const cost = 2 + (w === 1 ? 1 : 0) + (rough && !s.boots ? 1 : 0);
  const route = random(s.seed + '|banks').shuffle(finds);
  const found = s.discoveries.length;
  const travel = Math.min(
    goal - s.distance,
    (rough ? (s.boots ? 3 : 2) : s.canoe ? 3 : 2) - (s.morale < 3 ? 1 : 0),
  );
  const event = encounter(s);
  const entries: Effect[] = [
    {
      note: rough ? 'Climb the ridge' : 'Paddle upstream',
      distance: travel,
      food: -1,
      energy: -cost,
      morale: w === 2 ? -1 : 0,
      done: !travel,
    },
    { note: 'Find a relic for 55 points', energy: -2, morale: 2, done: found >= Math.min(5, land + 1) },
    { note: 'Stock the larder', food: w === 3 ? 8 : 5, energy: -1 },
    { note: 'Collect timber for upgrades', materials: w === 4 ? 5 : 3, energy: -1 },
    { note: 'Recover by the fire', energy: 6, morale: 2 },
    { note: 'Recover 2 more energy each dawn', materials: -3, morale: 1, done: s.camps >= 2 || s.day === days },
    { note: 'Travel 1 farther on water', materials: -3, energy: -1, done: s.canoe || land >= 4 },
    {
      note: 'On ridges, travel 1 farther for 1 less energy',
      materials: -2,
      energy: -1,
      done: s.boots || s.distance === goal,
    },
    {
      ...event,
      distance: Math.min(event.distance ?? 0, goal - s.distance),
      done: s.opportunityUsed || (!!event.distance && s.distance === goal),
    },
  ];
  return moves.map((id, i) => {
    const entry = entries[i];
    const delta = resources.map((key) => {
      const amount = entry[key] ?? 0;
      return Math.min(12 - s[key], amount);
    });
    const need = resources.find((key, j) => s[key] + delta[j] < 0);
    const waiting = id === 'food' || id === 'materials' || id === 'opportunity';
    const disabled =
      !s.actions || !!entry.done || !!need || (waiting && !entry.distance && !delta.some((x) => x > 0));
    return {
      ...entry,
      id,
      label: id === 'opportunity' ? event.label : labels[i],
      delta,
      disabled,
      need,
      discovery: route[found],
    };
  });
}
export function move(s: Journal, action: string): Journal {
  const op = options(s).find((o) => o.id === action);
  if (!op || op.disabled) return s;
  const next = { ...s, rev: s.rev + 1, actions: s.actions - 1 };
  resources.forEach((key, j) => (next[key] += op.delta[j]));
  let story = op.note + '.';
  if (action === 'opportunity') next.opportunityUsed = true;
  if (op.distance) {
    const { goal, legSize } = routeFor(s);
    next.distance += op.distance;
    story =
      next.distance === goal
        ? 'We found Aster Vale!'
        : 'Traveled ' + op.distance + ' leagues to ' + territory[Math.floor(next.distance / legSize)] + '.';
  }
  if (action === 'survey') {
    next.discoveries = [...s.discoveries, op.discovery];
    story = 'Found ' + op.discovery + '.';
  }
  if (action === 'canoe') next.canoe = true;
  if (action === 'boots') next.boots = true;
  if (action === 'camp') next.camps++;
  const changes = op.delta
    .map((v, i) => (v ? (v > 0 ? '+' : '') + v + ' ' + resources[i] : ''))
    .filter(Boolean);
  next.log = [...s.log, 'Day ' + s.day + ' · ' + story + ' ' + changes.join(', ')];
  return next;
}
export function expeditionScore(s: Journal, tier: number): GameSessionOutput {
  const { goal } = routeFor(s);
  const city = s.distance === goal;
  const supplies = 5 * (s.food + s.materials) + 10 * (s.energy + s.morale);
  return {
    score: s.distance * 25 + (city ? 400 : 0) + 55 * s.discoveries.length + supplies,
    accuracy: (s.distance / goal) * 0.8 + (s.energy + s.morale) / 120,
    levelReached: tier,
    summary:
      (city ? 'Aster Vale discovered!' : s.distance + ' leagues traveled.') +
      ' ' +
      s.discoveries.length +
      ' relics recovered.',
    metrics: [
      { label: 'Route', value: s.distance + '/' + goal },
      { label: 'Relics', value: '+' + 55 * s.discoveries.length },
      { label: 'Supplies & condition', value: '+' + supplies },
    ],
  };
}
