import { type Rules, choice } from '../engine.js';
type Trial = { count: number; digit: number; tint: number; options: number; offsets: number[] };
export const rules: Rules<Trial> = {
  chime: 698,
  duration: 45000,
  rounds: 30,
  dailyRounds: 40,
  init(r) {
    const options = r.level < 4 ? 4 : r.level < 7 ? 5 : 6;
    const count = r.rng('count', Math.floor(r.round / options))
      .shuffle(Array.from({ length: options }, (_, i) => i + 1))[r.round % options];
    const a = r.rng(),
      digit = a.chance(0.48 - 0.025 * r.level) ? count : 1 + ((count + a.int(options - 1)) % options);
    const offsets = Array.from({ length: count }, () => r.level < 4 ? 0 : (a.int(11) - 5) * (r.level - 2));
    return { count, digit, options, offsets, tint: r.rng('color').int(5) };
  },
  act(r, input) {
    const i = choice(input, r.state.options);
    if (i < 0) return;
    r.rapid(i + 1 === r.state.count, 21);
    r.next();
  },
};
