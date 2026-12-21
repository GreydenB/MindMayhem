import { type Rules, range, choice } from '../engine.js';
type Route = {
  cells: number[];
  values: number[];
  alt: number;
  step: number;
  phase: 'focus' | 'show' | 'recall' | 'rest';
};
export const rules: Rules<Route> = {
  dailyRounds: 7,
  init(r) {
    const a = r.rng(),
      old = r.state;
    const n = r.progressive ? Math.min(8, 3 + r.round) : old
      ? Math.max(3, Math.min(8, (r.daily ? 6 : 4) + Math.floor(r.level / 2), old.cells.length + (old.step === old.cells.length ? 1 : -1)))
      : Math.min(6, 3 + Math.floor((r.level - 1) / 2));
    r.wait(600);
    return {
      cells: a.shuffle(range(16)).slice(0, n),
      values: a
        .shuffle(range(25))
        .slice(0, n)
        .map((i) => i + 1)
        .sort((a, b) => a - b),
      alt: old?.alt ?? 0,
      step: 0,
      phase: 'focus',
    };
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'focus') {
      s.phase = 'show';
      r.wait(2500 + (s.cells.length - 3) * 100 - (r.level - 1) * 190);
    } else if (s.phase === 'show') {
      s.phase = 'recall';
      r.ready();
    } else if (r.round === 6)
      r.finish('You climbed ' + s.alt + ' m.', {
        metrics: [{ label: 'Pitches climbed', value: s.alt / 100 + ' / 7' }],
      });
    else r.next();
  },
  act(r, input) {
    const s = r.state,
      i = s.cells.indexOf(choice(input, 16));
    if (i < s.step || s.phase !== 'recall') return;
    const ok = i === s.step;
    r.judge(ok, 0, ok ? 'Secure' : 'Slipped');
    if (ok && ++s.step < s.cells.length) return;
    if (ok) {
      r.points += 110 + 35 * s.cells.length;
      s.alt += 100;
      r.flash(true, s.alt === 700 ? 'Summit reached' : '+100 m');
    }
    s.phase = 'rest';
    r.wait(880);
  },
};
