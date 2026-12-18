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
  note: string;
};
// Compare a pass only with the odds available at the time. The gamble
// settles against the print kept, never against an unseen future draw.
export function atRisk(s: Shoot) {
  return s.shots[s.index] > continuation(s.guide, s.shots.length - s.index - 1) + 1e-8;
}

function scorePrint(s: Shoot): Photo {
  const { place, index, shots, guide, wager } = s;
  const quality = shots[index];
  const waiting = continuation(guide, shots.length - index - 1);
  const planning = Math.max(0, 90 - Math.round(2 * Math.max(0, waiting - quality)));
  // Even a narrow lighting range has a shot worth full photo credit.
  const photoPoints = Math.round((105 * quality) / Math.max(...guide.quality));
  const risk = !wager ? 0 : quality > wager ? 5 : -Math.min(90, 35 + 2 * (wager - quality));
  const merit = Math.max(0, planning + photoPoints + risk);
  return { place, index, quality, planning, photoPoints, risk, merit };
}
export const rules: Rules<Shoot> = {
  chime: 660,
  init(r) {
    const place = r.rng('route', 0).shuffle(range(5))[r.round];
    const guide = guides[Math.min(4, Math.floor((r.level - 1) / 3) + Math.floor(r.round / 2))];
    const count = Math.min(15, 8 + r.rng('length').int(3) + Math.floor(r.level / 2) + (r.round % 2));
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
            label: 'Risks won',
            value: s.album.filter((p) => p.risk > 0).length + ' / ' + s.album.filter((p) => p.risk).length,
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
    if (!take) {
      if (atRisk(s)) s.wager = Math.max(s.wager, x);
      s.index++;
      if (n > 1) return;
    }
    const print = scorePrint(s);
    s.note = take
      ? `Captured ${x}. Waiting was worth ${continuation(s.guide, n).toFixed(1)} on average.`
      : `The last shot (${print.quality}) was automatic.`;
    if (s.wager)
      s.note += print.risk > 0 ? ` You beat the ${s.wager} you passed.` : ` You needed to beat ${s.wager}.`;
    r.judge(print.risk >= 0 && print.planning === 90, 0);
    r.points += print.merit;
    s.album = [...s.album, print];
    s.phase = 'review';
  },
};
