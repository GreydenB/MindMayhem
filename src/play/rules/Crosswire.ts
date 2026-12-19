import { type Rules, choice } from '../engine.js';
type Trial = { count: number; digit: number; tint: number };
export const rules: Rules<Trial> = {
  chime: 698,
  duration: 45000,
  rounds: 36,
  init(r) {
    const count = r.rng('count', Math.floor(r.round / 4)).shuffle([1, 2, 3, 4])[r.round % 4];
    const a = r.rng(),
      digit = a.chance(0.48 - 0.025 * r.level) ? count : 1 + ((count + a.int(3)) % 4);
    return { count, digit, tint: r.rng('color').int(5) };
  },
  act(r, input) {
    const i = choice(input, 4);
    if (i < 0) return;
    r.rapid(i + 1 === r.state.count, 21);
    r.next();
  },
};
