import { type Rules, choice } from '../engine.js';
type Gem = { id: number; same: boolean };
export const rules: Rules<Gem> = {
  duration: 45000,
  rounds: 32,
  init(r) {
    const n = Math.min(12, 5 + r.level),
      a = r.rng(),
      same = r.round > 0 && a.chance(0.48);
    r.warmup = 1;
    if (!r.untimed) r.wait(r.round ? 2450 - 118 * r.level : 1250);
    return { id: r.round === 0 ? a.int(n) : same ? r.state.id : (r.state.id + 1 + a.int(n - 1)) % n, same };
  },
  act(r, input) {
    if (r.untimed && !r.round && input === 'ready') return r.next();
    if (!r.round || choice(input, 2) < 0) return;
    r.rapid((input === '1') === r.state.same, 26);
    r.next();
  },
  alarm(r) {
    if (r.round) r.judge(false, 0, 'Missed');
    r.next();
  },
};
