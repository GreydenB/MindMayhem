import { type Rules, range, choice } from '../engine.js';
type Trail = {
  n: number;
  path: number[];
  step: number;
  phase: 'watch' | 'recall' | 'review';
  perfect: number;
};
const doorMs = (level: number) => level <= 3 ? 1250 - level * 75 : 1025 - (level - 3) * 65;

export const rules: Rules<Trail> = {
  chime: 466,
  dailyRounds: 6,
  init(r) {
    const a = r.rng(),
      perfect = r.state?.perfect ?? 0,
      len = r.progressive ? [2, 3, 4, 5, 7, 9][r.round] : Math.min(9, [2, 3, 3, 4, 4, 4, 5, 5, 6, 6][r.level - 1]
        + Math.floor(perfect / (r.level <= 2 ? 3 : r.level <= 6 ? 2 : 1))),
      n = r.level >= 3 ? 4 : 3;
    const path = [a.int(n * n)];
    while (path.length < len) {
      const p = path[path.length - 1],
        teleport = r.level >= 6 && len >= 5 && a.chance(0.12 + 0.08 * (r.level - 6));
      const free = range(n * n).filter((i) => !path.includes(i)),
        near = free.filter(
          (i) => Math.abs((i % n) - (p % n)) <= 1 && Math.abs(Math.floor(i / n) - Math.floor(p / n)) <= 1,
        );
      // A trapped corner must not accidentally introduce a jump in beginner play.
      if (!near.length && r.level < 6) {
        path.pop();
        continue;
      }
      path.push(a.pick(!teleport && near.length ? near : free));
    }
    r.wait(doorMs(r.level));
    return { path, n, phase: 'watch', step: 0, perfect };
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'review') {
      if (r.round === 5) r.finish(s.perfect + ' complete trails out of 6');
      else r.next();
      return;
    }
    if (++s.step === s.path.length) {
      s.step = 0;
      s.phase = 'recall';
      r.ready();
    } else r.wait(doorMs(r.level));
  },
  act(r, input) {
    const s = r.state;
    if (s.phase !== 'recall' || choice(input, s.n * s.n) < 0) return;
    const ok = +input === s.path[s.step];
    r.judge(ok, Math.ceil(190 / s.path.length), ok ? 'Found' : 'Missed door');
    r.ready();
    if (ok && ++s.step < s.path.length) return;
    if (ok) s.perfect++;
    s.phase = 'review';
    r.wait(1050);
  },
};
