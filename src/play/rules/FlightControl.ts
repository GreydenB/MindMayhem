import { type Rules, choice } from '../engine.js';
type Flight = { heading: number; alt: number; direction: boolean; limit: number };
export const rules: Rules<Flight> = {
  duration: 45000,
  rounds: 20,
  dailyRounds: 36,
  init(r) {
    const a = r.rng(),
      north = a.chance(0.5),
      above = a.chance(0.34 + 0.033 * r.level) !== north;
    const direction = r.round ? a.chance(0.28 + 0.046 * r.level) !== r.state.direction : a.chance(0.5);
    const switchMs = r.round && direction !== r.state.direction ? 200 : 0;
    const limit = r.dailyWindow(3900 - r.level * 200 - Math.min(400, r.round * 13), 3700, 2150, switchMs);
    if (!r.untimed) r.wait(limit);
    return {
      direction,
      limit,
      heading: (north ? 0 : 180) + (r.level < 3 ? 0 : (a.int(5) - 2) * 26),
      alt: 10000 + (above ? 1 : -1) * (r.level > 5 ? 100 : 500) * (1 + a.int(8)),
    };
  },
  act(r, input) {
    if (choice(input, 2) < 0) return;
    const s = r.state;
    r.rapid((input === '0') === (s.direction ? s.heading < 90 : s.alt > 10000), 41);
    r.next();
  },
  alarm(r) {
    r.timeout('Out of range');
  },
};
