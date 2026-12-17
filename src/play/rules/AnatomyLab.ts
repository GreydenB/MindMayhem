import { type Rules, range, choice } from '../engine.js';
type Lab = {
  pool: number[];
  tray: number[];
  patients: number[][];
  active: number;
  turn: number;
  phase: 'start' | 'open' | 'move' | 'end';
  possible: number;
};
export const rules: Rules<Lab> = {
  init(r) {
    const n = Math.min(11, 5 + r.round + Math.floor((r.level - 1) / 2)),
      a = r.rng();
    const pool =
      r.level + r.round < 5
        ? [0, 1, 2, 3, 4, 5, 6, 7].slice(0, n)
        : a.shuffle([3, 5, 6, 7, 8, ...a.shuffle([0, 1, 2, 4, 9, 10, 11]).slice(0, n - 5)]);
    const patients = range(r.level < 6 ? 1 : r.level < 9 ? 2 : 3).map(() => [] as number[]);
    r.wait(1000);
    return {
      pool,
      tray: a.shuffle(pool),
      patients,
      active: 0,
      phase: 'start',
      turn: 0,
      possible: (r.state?.possible ?? 0) + n * patients.length,
    };
  },
  act(r, input) {
    const s = r.state,
      i = choice(input, 12);
    if (s.phase !== 'open' || !s.pool.includes(i)) return;
    const chart = s.patients[s.active],
      ok = !chart.includes(i);
    r.judge(ok, Math.ceil(265 / (s.pool.length * s.patients.length)), ok ? 'Examined' : 'Already examined');
    s.turn++;
    if (ok) chart.push(i);
    if (!ok || s.patients.every((c) => c.length === s.pool.length)) {
      s.phase = 'end';
      r.wait(1150);
      return;
    }
    const a = r.rng('visit' + s.turn),
      others = range(s.patients.length).filter((j) => j !== s.active && s.patients[j].length < s.pool.length);
    const prev = s.active;
    if (others.length && (chart.length === s.pool.length || a.chance(0.34 + 0.12 * (r.level - 6))))
      s.active = a.pick(others);
    s.tray = a.shuffle(s.pool);
    s.phase = 'move';
    r.wait(prev === s.active ? 300 : 780);
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'end') {
      if (r.round === 3)
        r.finish(r.correct + ' examinations across four rounds.', { accuracy: r.correct / s.possible });
      else r.next();
    } else {
      s.phase = 'open';
      r.ready();
    }
  },
};
