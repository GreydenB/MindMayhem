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
  guide: Guide;
  shots: number[];
  index: number;
  album: Photo[];
  phase: 'ready' | 'review' | 'album';
  wager: number;
  wagerValue: number;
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
  [0, 5, 2, 3, 3],
  [0, 5, 2, 3, 1],
  [2, 5, 2, 3, 1],
  [2, 5, 5, 3, 1],
  [2, 5, 5, 1, 1],
  [2, 5, 5, 1, 4],
  [3, 5, 5, 1, 4],
];

// Probability of seeing at least one strictly better shot before the end.
export function improvementChance(guide: Guide, quality: number, remaining: number) {
  const better = guide.quality.reduce((p, q, i) => p + (q > quality ? guide.weights[i] : 0), 0);
  return 1 - (1 - better / 100) ** remaining;
}

export function chanceLabel(chance: number) {
  return chance >= 0.9995 && chance < 1 ? '>99.9%' : (100 * chance).toFixed(1) + '%';
}

function scorePrint(s: Shoot): Photo {
  const { place, index, shots, guide, wager, odds, regret } = s;
  const quality = shots[index];
  // Small differences in expected quality cost little. Stacking bad passes
  // or giving up a large edge still costs points even after a lucky recovery.
  const planning = Math.max(0, 90 - Math.round(0.55 * regret + 0.025 * regret ** 2));
  // Even a narrow lighting range has a shot worth full photo credit.
  const photoPoints = Math.round((105 * quality) / Math.max(...guide.quality));
  const gain = quality - wager;
  const risk = !wager || gain === 0 ? 0 : gain > 0
    ? Math.round(5 * Math.min(1, gain / 12) * Math.min(1, 2 * (1 - odds)))
    : -Math.min(90, 12 + 3 * -gain);
  const merit = Math.max(0, planning + photoPoints + risk);
  return { place, index, quality, planning, photoPoints, risk, merit };
}
export const rules: Rules<Shoot> = {
  chime: 660,
  init(r) {
    const place = r.rng('route', 0).shuffle(range(5))[r.round];
    const guide = guides[lightByTier[r.level - 1][r.round]];
    const count = 8 + r.rng('length').int(3) + (r.round % 2);
    const rng = r.rng('shots');
    const shots = range(count).map(() => {
      let draw = rng.int(100);
      return guide.quality[guide.weights.findIndex((w) => (draw -= w) < 0)];
    });
    return {
      place,
      guide,
      shots,
      index: 0,
      phase: 'ready',
      wager: 0,
      wagerValue: 0,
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
            value: s.album.reduce((total, p) => total + p.planning, 0) + ' / 450',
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
        `You had a ${chanceLabel(s.odds)} chance to improve and ${result}.` +
        (take ? '' : ' The last shot was automatic.');
    }
    r.judge(print.risk >= 0 && print.planning >= 85, 0);
    r.points += print.merit;
    s.album = [...s.album, print];
    s.phase = 'review';
  },
};
