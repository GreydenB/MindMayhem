import { type Rules, range, choice } from '../engine.js';
type Planet = { x: number; y: number; size: number; tint: number };
type Systems = { fields: Planet[][]; phase: 'scan' | 'choose' | 'jump'; target: number };
export const rules: Rules<Systems> = {
  chime: 659,
  duration: 45000,
  rounds: 15,
  dailyRounds: 19,
  init(r) {
    const a = r.rng(),
      d = r.progressive ? r.level : Math.min(10, r.level + Math.floor(r.round / 7)),
      n = 2 + d + a.int(3),
      more = n + (d <= 2 ? 3 + a.int(2) : d <= 4 ? 2 + a.int(2) : d <= 7 ? 1 + a.int(2) : 1),
      target = a.int(2);
    const fields = [0, 1].map((i) =>
      a
        .shuffle(range(20))
        .slice(0, i === target ? more : n)
        .map((k) => ({
          x: 14 + 24 * (k % 4) + a.int(5) - 2,
          y: 14 + 24 * Math.floor(k / 4) + a.int(5) - 2,
          size: 6 + a.int(5),
          tint: a.int(6),
        })),
    );
    r.wait(r.dailyWindow(1540 - d * 102, 1450, 900));
    return { fields, target, phase: 'scan' };
  },
  alarm(r) {
    if (r.state.phase === 'scan') {
      r.state.phase = 'choose';
      r.ready();
    } else r.next();
  },
  act(r, input) {
    const s = r.state;
    if (s.phase !== 'choose' || choice(input, 2) < 0) return;
    const ok = s.target === +input;
    // Credit time spent on longer introductory scans without changing Daily normalization.
    const difficulty = r.progressive ? r.level : Math.min(10, r.level + Math.floor(r.round / 7));
    r.rapid(ok, r.untimed ? 56 : 56 + 3 * (10 - difficulty));
    s.phase = 'jump';
    r.wait(380);
  },
};
