import { type Rules, choice } from '../engine.js';
type Gem = { id: number; same: boolean };
export const rules: Rules<Gem> = {
  duration: 45000,
  rounds: 25,
  dailyRounds: 40,
  init(r) {
    const n = Math.min(12, 5 + r.level),
      a = r.rng(),
      same = r.round > 0 && a.chance(0.48);
    r.warmup = 1;
    if (!r.untimed) r.wait(r.round ? r.dailyWindow(2450 - 118 * r.level, 2450, 1800) : 1250);
    if (!r.round) return { id: a.int(n), same };
    const previous = r.state.id;
    if (same) return { id: previous, same };
    // Each ID is a unique color/shape pair. Lures share one feature.
    const others = Array.from({ length: n - 1 }, (_, i) => (previous + i + 1) % n);
    const lures = others.filter((id) => id % 6 === previous % 6 || id % 4 === previous % 4);
    const similar = r.level >= 4 && lures.length && a.chance(0.12 * (r.level - 3));
    return { id: a.pick(similar ? lures : others), same };
  },
  act(r, input) {
    if (r.untimed && !r.round && input === 'ready') return r.next();
    if (!r.round || choice(input, 2) < 0) return;
    r.rapid((input === '1') === r.state.same, 26);
    r.next();
  },
  alarm(r) {
    if (r.round) r.timeout('Missed');
    else r.next();
  },
};
