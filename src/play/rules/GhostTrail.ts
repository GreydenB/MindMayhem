import { type Rules, range, choice } from '../engine.js';
type Trail = {
  n: number;
  path: number[];
  step: number;
  phase: 'watch' | 'recall' | 'review';
  perfect: number;
};
const doorMs = (level: number) => level <= 3 ? 1250 - level * 115 : 780 - 25 * level;

export const rules: Rules<Trail> = {
  chime: 466,
  init(r) {
    const a = r.rng(),
      perfect = r.state?.perfect ?? 0,
      len = r.level <= 3
        ? (r.level === 1 ? 2 : 3) + Math.floor((perfect + Number(r.level === 3)) / 2)
        : Math.min(9, Math.min(6, 3 + Math.floor((r.level - 1) / 2)) + perfect),
      n = len > 4 ? 4 : 3;
    const path = [a.int(n * n)];
    while (path.length < len) {
      const p = path[path.length - 1],
        teleport = r.level >= 4 && len >= 5 && a.chance(0.14 + 0.05 * r.level);
      const free = range(n * n).filter((i) => !path.includes(i)),
        near = free.filter(
          (i) => Math.abs((i % n) - (p % n)) <= 1 && Math.abs(Math.floor(i / n) - Math.floor(p / n)) <= 1,
        );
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
