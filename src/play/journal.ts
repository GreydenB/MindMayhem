import type { GameSessionOutput } from '../types/game';
import { random } from './engine.js';
import { masteryTier, MAX_TIER } from '../engine/tiers.js';

export const dayMs = 86400000;
type Route = {
  days: number;
  goal: number;
  // Starting distance of each territory, including the city.
  markers: number[];
  ridges: number[];
  forecast?: number[];
};
const campaign: Route = { days: 7, goal: 20, markers: [0, 4, 8, 12, 16, 20], ridges: [2, 4] };
const tutorial: Route = { days: 2, goal: 10, markers: [0, 2, 4, 6, 8, 10], ridges: [2, 4] };

// Only change one pressure at a time. The route is bounded by the distance
// achievable with a camp, both upgrades and ten fully equipped travel actions.
// See the all-weather itinerary in tests/strategy.cjs.
function chart(seed: string, tier: number): Route {
  if (tier === 1) return { ...campaign, forecast: random(seed + '|weather').shuffle([0, 0, 1, 2, 3, 3, 4]) };
  const rng = random(seed + '|map');
  const goal = tier === MAX_TIER ? 30 : tier >= 9 ? 27 : tier >= 6 ? 24 : 21;
  const lengths = [3, 3, 3, 3, 3];
  for (let i = 15; i < goal; i++) lengths[rng.int(5)]++;
  const markers = [0];
  for (const length of lengths) markers.push(markers.at(-1)! + length);
  const ridges = rng
    .shuffle([1, 2, 3, 4])
    .slice(0, tier >= 8 ? 3 : 2)
    .sort();
  // Introduce the third adverse day before the four-day weather pattern.
  const adverse = tier >= 10 ? 5 : tier >= 4 ? 4 : tier === 3 ? 3 : 2;
  const forecast = rng.shuffle(
    Array.from({ length: 7 }, (_, i) => (i < adverse ? (i % 2 ? 2 : 1) : rng.pick([0, 3, 4]))),
  );
  return { days: 7, goal, markers, ridges, forecast };
}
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
  // Older saved journals have no tier or chart and retain the original route.
  tier?: number;
  nextTier?: number;
  route?: Route;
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
  tier = 1,
  seed = 'Glasswater · ' + new Date(start * dayMs).toISOString().slice(0, 10) + ' · Tier ' + masteryTier(tier),
): Journal {
  tier = masteryTier(tier);
  return {
    seed,
    tier,
    route: chart(seed, tier),
    start,
    rev,
    day: 1,
    actions: 3,
    distance: 0,
    food: tier >= 9 ? 5 : tier >= 5 ? 6 : 7,
    energy: tier === MAX_TIER ? 7 : 8,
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
  return { ...depart(0, 1, 1, seed), practice: true };
}
export function routeFor(s: Journal) {
  return s.practice ? tutorial : (s.route ?? campaign);
}
export function position(s: Journal) {
  const { markers, ridges } = routeFor(s);
  const leg = markers.filter((start) => start <= s.distance).length - 1;
  const fraction =
    leg === markers.length - 1 ? 0 : (s.distance - markers[leg]) / (markers[leg + 1] - markers[leg]);
  return { leg, rough: ridges.includes(leg), progress: (leg + fraction) / (markers.length - 1) };
}
export function unlockedTier(s?: Journal | null) {
  return masteryTier(s?.nextTier ?? s?.tier);
}
export function climate(s: Journal, day = s.day) {
  return routeFor(s).forecast?.[day - 1] ?? random(s.seed + '|weather|' + day).int(weather.length);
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
  const event = random(s.seed + '|encounters').shuffle(encounters)[day - 1];
  if ((s.tier ?? 1) < 7) return event;
  // A detour now competes with supplies for the main route.
  if (event.distance) return { ...event, energy: (event.energy ?? 0) - 2, morale: (event.morale ?? 0) - 1 };
  if (event.food && event.food > 0) return { ...event, morale: (event.morale ?? 0) - 2 };
  return { ...event, materials: -1 };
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
  const { days, goal, ridges } = routeFor(s);
  const w = climate(s);
  const { leg: land, rough } = position(s);
  const tier = s.tier ?? 1;
  const cost = 2 + (w === 1 ? 1 : 0) + (rough && !s.boots ? (tier >= 3 ? 2 : 1) : 0);
  const stride = rough ? (s.boots ? 3 : tier >= 8 ? 1 : 2) : s.canoe ? 3 : 2;
  const route = random(s.seed + '|banks').shuffle(finds);
  const found = s.discoveries.length;
  const travel = Math.min(goal - s.distance, Math.max(1, stride - (s.morale < 3 ? 1 : 0)));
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
    {
      note: 'Recover 2 more energy each dawn',
      materials: -3,
      morale: 1,
      done: s.camps >= 2 || s.day === days,
    },
    {
      note: 'Travel 1 farther on water',
      materials: -3,
      energy: -1,
      done: s.canoe || ![0, 1, 2, 3, 4].some((i) => i >= land && !ridges.includes(i)),
    },
    {
      note: 'Cross ridges at 3 leagues for 2 energy before weather',
      materials: -2,
      energy: -1,
      done: s.boots || !ridges.some((i) => i >= land),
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
    const { goal } = routeFor(s);
    next.distance += op.distance;
    story =
      next.distance === goal
        ? 'We found Aster Vale!'
        : 'Traveled ' + op.distance + ' leagues to ' + territory[position(next).leg] + '.';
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
    levelReached: masteryTier(s.practice ? tier : s.tier),
    completed: city,
    proof: s.practice ? undefined : { rev: s.rev, day: s.start },
    expeditionTier: s.practice ? undefined : s.nextTier,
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

// The same rules apply to local guest journals and authenticated server journals.
// Only the latter can be used as proof of a ranked Expedition.
export function journalPage(old: Journal | null, action: string, rev: number, now: number) {
  const today = Math.floor(now / dayMs);
  const current = old ? dawn(old, today) : null;
  const canStart = !current || (current.claimed && today >= current.start + 7);
  let journal = current;
  let awarded = false;
  if (action !== 'read') {
    if (rev !== (current?.rev ?? 0)) return;
    if (action === 'start' && canStart) journal = depart(today, rev + 1, unlockedTier(current));
    else if (current && complete(current) && !current.claimed && action === 'claim') {
      const nextTier = masteryTier((current.tier ?? 1) + Number(current.distance === routeFor(current).goal));
      journal = { ...current, claimed: true, nextTier, rev: rev + 1 };
      awarded = true;
    } else if (current) journal = move(current, action);
    if (current === journal) return;
  }
  return {
    journal, tier: unlockedTier(journal), today, resetIn: (today + 1) * dayMs - now, awarded,
    canStart: !journal || (journal.claimed && today >= journal.start + 7),
  };
}
