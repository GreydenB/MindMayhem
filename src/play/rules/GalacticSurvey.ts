import { type Rules, range, choice } from '../engine.js';
type Planet = { x: number; y: number; size: number; tint: number };
type Systems = { fields: Planet[][]; phase: 'scan' | 'choose' | 'jump'; target: number };
export const rules: Rules<Systems> = {
  chime: 659,
  duration: 45000,
  rounds: 18,
  init(r) {
    const a = r.rng(),
      d = Math.min(10, r.level + Math.floor(r.round / 7)),
      n = 2 + d + a.int(3),
      more = n + 1 + a.int(Math.max(1, 4 - Math.floor(d / 3))),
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
    r.wait(1540 - d * 102);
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
    r.rapid(ok, 56);
    s.phase = 'jump';
    r.wait(380);
  },
};
