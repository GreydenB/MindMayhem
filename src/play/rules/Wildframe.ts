import { range, type Rules } from '../engine.js';

export const habitats = ['Tropical forest', 'Savannah', 'Woodland', 'Wetlands', 'Arctic'];
export const species = [
  'Toucan', 'Jaguar', 'Sloth',
  'Giraffe', 'Elephant', 'Zebra',
  'Red Fox', 'Deer', 'Brown Bear',
  'Flamingo', 'Heron', 'Alligator',
  'Arctic Hare', 'Arctic Fox', 'Polar Bear',
];
export const guides = [
  {
    title: 'Even light',
    note: 'Every quality is equally likely.',
    weights: [20, 20, 20, 20, 20],
    quality: [20, 40, 60, 80, 100],
  },
  {
    title: 'Cloud breaks',
    note: 'Most shots are modest. Perfect light is rare.',
    weights: [25, 30, 25, 15, 5],
    quality: [30, 42, 56, 75, 100],
  },
  {
    title: 'Sun or shade',
    note: 'Two peaks make both low and high scores common.',
    weights: [35, 10, 5, 35, 15],
    quality: [15, 40, 64, 84, 96],
  },
  {
    title: 'Quiet hour',
    note: 'Steady light gives a narrow range of scores.',
    weights: [10, 20, 35, 25, 10],
    quality: [63, 71, 75, 79, 87],
  },
  {
    title: 'Fleeting light',
    note: 'Only one shot in ten beats 66 on average.',
    weights: [20, 25, 45, 7, 3],
    quality: [37, 54, 66, 93, 100],
  },
  {
    title: 'Dappled light',
    note: 'Most sightings are near 70. Only perfect light beats 85.',
    weights: [15, 15, 40, 15, 15],
    quality: [40, 60, 70, 85, 100],
  },
];
type Guide = (typeof guides)[number];
// V[n] is the value before seeing the next independent draw with n left.
export function continuation(g: Guide, count: number) {
  let v = 0;
  for (let i = 0; i < count; i++)
    v = g.quality.reduce((sum, x, j) => sum + (Math.max(x, v) * g.weights[j]) / 100, 0);
  return v;
}
export type Photo = {
  place: number;
  quality: number;
  index: number;
  planning: number;
  photoPoints: number;
  risk: number;
  merit: number;
};
type Shoot = {
  place: number;
  level: number;
  guide: Guide;
  shots: number[];
  index: number;
  album: Photo[];
  phase: 'ready' | 'review' | 'album';
  wager: number;
  wagerValue: number;
  wagerCost: number;
  odds: number;
  regret: number;
  note: string;
};
// Each promotion replaces one easy distribution with a harder decision:
// even draws, split peaks, narrow margins, then increasingly rare highlights.
const lightByTier = [
  [0, 0, 0, 2, 3],
  [0, 0, 2, 2, 3],
  [0, 5, 2, 2, 3],
  [0, 5, 2, 3, 1],
  [2, 5, 3, 1, 1],
  [2, 5, 3, 1, 4],
  [5, 5, 3, 1, 4],
  [5, 3, 1, 4, 4],
  [3, 1, 4, 4, 4],
  [1, 4, 4, 4, 4],
];

// Probability of seeing at least one strictly better shot before the end.
export function improvementChance(guide: Guide, quality: number, remaining: number) {
  const better = guide.quality.reduce((p, q, i) => p + (q > quality ? guide.weights[i] : 0), 0);
  return 1 - (1 - better / 100) ** remaining;
}

function scorePrint(s: Shoot): Photo {
  const { place, level, index, shots, guide, wager, wagerCost, odds, regret } = s;
  const quality = shots[index];
  const minQ = Math.min(...guide.quality);
  const maxQ = Math.max(...guide.quality);

  // Risk outcomes: passing an above-EV shot opens the +20 upside ONLY if it pays off;
  // otherwise you suffer a strict downside penalty.
  const gain = quality - wager;
  const wonRisk = Boolean(wager && gain > 0);
  const riskPenalty = wager && gain <= 0
    ? (gain === 0 ? -Math.min(18, 6 + level) : -Math.min(100, 18 + Math.round((3.4 + 0.25 * level) * -gain)))
    : 0;

  // Planning starts at 80. Low tiers stay gentle; higher tiers crack down sharply on EV mistakes.
  // Only a clean, single calculated wager that actually pays off forgives its small gamble cost.
  const forgiven = wonRisk && regret - wagerCost < 1.5 ? Math.min(wagerCost, 6) : 0;
  const effectiveRegret = Math.max(0, regret - forgiven);
  const linearRate = level <= 2 ? 0.72 : 0.95 + 0.1 * level;
  const quadRate = level <= 2 ? 0.03 : 0.055 + 0.004 * level;
  const rawPlanningLoss = linearRate * effectiveRegret + quadRate * effectiveRegret ** 2;
  const minStep = effectiveRegret >= 0.4 && level >= 3 ? 1 : 0;
  const planning = Math.max(0, 80 - Math.max(minStep, Math.round(rawPlanningLoss)));

  // Photo quality (0..100). Low tiers scale leniently; higher tiers stretch dynamic range
  // so settling for mediocre shots doesn't grant near-full credit.
  const floorQ = level <= 2 ? 0 : minQ * Math.min(0.75, 0.22 + 0.07 * (level - 2));
  const norm = Math.max(0, Math.min(1, (quality - floorQ) / Math.max(1, maxQ - floorQ)));
  const curve = level <= 2 ? 1 : 1 + 0.05 * (level - 2);
  const photoPoints = Math.round(100 * norm ** curve);

  // Full +20 risk bonus requires a bold, long-shot gamble (slim odds + huge jump + clean planning).
  // So 200/200 requires 80 planning + 100 peak photo + 20 rare winning risk simultaneously.
  const gainShare = Math.min(1, Math.max(0, gain) / 20);
  const rarity = Math.min(1, Math.max(0, (1 - odds) / 0.78));
  const risk = wonRisk
    ? Math.max(1, Math.round(20 * gainShare * rarity * (planning / 80)))
    : riskPenalty;

  const merit = Math.max(0, Math.min(200, planning + photoPoints + risk));
  return { place, index, quality, planning, photoPoints, risk, merit };
}
export const rules: Rules<Shoot> = {
  chime: 660,
  init(r) {
    const place = r.rng('route', 0).shuffle(range(5))[r.round];
    const guide = guides[lightByTier[r.level - 1][r.round]];
    // Low tiers enjoy 9-11 chances; higher tiers trim the roll down to 5-7 shots.
    const baseCount = Math.max(5, 9 - Math.floor((r.level - 1) / 2));
    const count = baseCount + r.rng('length').int(3) + Number(r.level <= 3 && r.round % 2 === 1);
    const rng = r.rng('shots');
    const shots = range(count).map(() => {
      let draw = rng.int(100);
      return guide.quality[guide.weights.findIndex((w) => (draw -= w) < 0)];
    });
    return {
      place,
      level: r.level,
      guide,
      shots,
      index: 0,
      phase: 'ready',
      wager: 0,
      wagerValue: 0,
      wagerCost: 0,
      odds: 0,
      regret: 0,
      note: '',
      album: r.state?.album ?? [],
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.phase === 'album') {
      if (input !== 'finish') return;
      const mean = s.album.reduce((v, p) => v + p.quality, 0) / 5;
      return r.finish('Five photographs · ' + mean.toFixed(1) + ' average quality', {
        accuracy: r.points / 1000,
        avgResponseMs: undefined,
        metrics: [
          { label: 'Photo quality', value: mean.toFixed(1) },
          {
            label: 'Planning',
            value: s.album.reduce((total, p) => total + p.planning, 0) + ' / 400',
          },
        ],
      });
    }
    if (s.phase === 'review') {
      if (input !== 'next') return;
      if (r.round === 4) s.phase = 'album';
      else r.next();
      return;
    }
    if (input !== 'pass' && input !== 'capture') return;
    const n = s.shots.length - s.index - 1;
    const x = s.shots[s.index];
    const take = input === 'capture';
    const value = continuation(s.guide, n);
    s.regret += Math.max(0, take ? value - x : x - value);
    if (!take) {
      if (x > s.wager && x > value + 1e-8) {
        s.wager = x;
        s.wagerValue = value;
        s.wagerCost = x - value;
        s.odds = improvementChance(s.guide, x, n);
      }
      s.index++;
      if (n > 1) return;
    }
    const print = scorePrint(s);
    s.note = take
      ? `Captured ${x}. Waiting was worth ${value.toFixed(1)} on average.`
      : `The last shot (${print.quality}) was automatic.`;
    if (s.wager) {
      const difference = print.quality - s.wager;
      const result = difference === 0 ? 'tied' : difference > 0 ? `gained ${difference}` : `lost ${-difference}`;
      s.note = `You passed ${s.wager} when waiting was worth ${s.wagerValue.toFixed(1)} on average. ` +
        `You ${result}.` +
        (take ? '' : ' The last shot was automatic.');
    }
    r.judge(print.risk >= 0 && print.planning >= 75, 0);
    r.points += print.merit;
    s.album = [...s.album, print];
    s.phase = 'review';
  },
};
