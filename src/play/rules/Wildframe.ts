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
export type Photo = { place: number; quality: number; index: number; merit: number };
type Shoot = {
  place: number;
  guide: Guide;
  shots: number[];
  index: number;
  album: Photo[];
  phase: 'ready' | 'review' | 'album';
  loss: number;
  note: string;
  tip: string;
};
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
      loss: 0,
      note: '',
      tip: '',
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
          { label: 'Strategy', value: (r.points / 10).toFixed(1) + '%' },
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
    const value = continuation(s.guide, n);
    const x = s.shots[s.index];
    const take = input === 'capture';
    const regret = Math.max(0, take ? value - x : x - value);
    s.loss += regret;
    r.judge(regret < 1e-8, 0);
    s.note =
      (take ? 'Captured ' : 'Passed ') +
      x +
      ' with ' +
      n +
      ' left. Waiting was worth ' +
      value.toFixed(1) +
      ' on average.';
    if (regret >= 1e-8 && !s.tip)
      s.tip =
        'At shot ' +
        (s.index + 1) +
        (take ? ', waiting was better by ' : ', keeping the shot was better by ') +
        regret.toFixed(1) +
        '.';
    if (!take) {
      s.index++;
      if (n > 1) return;
      s.note += ' The final photo was automatic.';
    }
    // Only the expected opportunity cost affects points. The contact sheet
    // and the actual quality of a forced last shot are purely descriptive.
    const merit = Math.max(0, 200 - Math.round(3 * s.loss));
    r.points += merit;
    s.album = [...s.album, { place: s.place, index: s.index, quality: s.shots[s.index], merit }];
    s.phase = 'review';
  },
};
