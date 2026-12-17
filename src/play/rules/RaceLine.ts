import { type Rules, choice } from '../engine.js';
type Grid = { center: number; outside: number };
export const rules: Rules<Grid> = {
  duration: 45000,
  init(r) {
    const a = r.rng(),
      center = a.int(2);
    r.wait(2380 - r.level * 126);
    return { center, outside: a.chance(0.36 + 0.032 * r.level) ? 1 - center : center };
  },
  act(r, input) {
    if (choice(input, 2) < 0) return;
    r.rapid(+input === r.state.center, 24);
    r.next();
  },
  alarm(r) {
    r.judge(false, 0, 'Missed');
    r.next();
  },
};
