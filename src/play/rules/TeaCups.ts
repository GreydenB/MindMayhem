import { type Rules, range, choice } from '../engine.js';
type Tray = {
  n: number;
  open: boolean[];
  cups: number[];
  at: number;
  board: number;
  pad: number;
  times: number[];
  changes: number;
  bumps: number;
  total: number;
};
export const rules: Rules<Tray> = {
  chime: 880,
  init(r) {
    const n = r.round === 0 && r.level < 3 ? 9 : 11,
      a = r.rng(),
      open = range(n * n).map(() => false),
      at = n + 1;
    function carve(i: number) {
      open[i] = true;
      for (const d of a.shuffle([-n, 1, n, -1])) {
        const j = i + 2 * d;
        if (j > n && j < n * (n - 1) && Math.abs((j % n) - (i % n)) <= 2 && !open[j]) {
          open[i + d] = true;
          carve(j);
        }
      }
    }
    carve(at);
    const count = Math.min(6, 2 + Math.floor(r.level / 3) + r.round);
    const cups = a
      .shuffle(range(n * n).filter((i) => open[i] && i !== at && (i % n) % 2 && Math.floor(i / n) % 2))
      .slice(0, count);
    const times = [4800 - 230 * (r.level - 1), 7100 - r.level * 290];
    r.wait(times[0]);
    return { n, open, cups, at, board: 0, pad: 0, times, changes: 0, bumps: 0, total: count };
  },
  alarm(r) {
    const s = r.state;
    if (!s.cups.length) {
      if (r.round === 2) r.finish('All three gardens served.');
      else r.next();
      return;
    }
    const i = s.times[0] <= s.times[1] ? 0 : 1,
      a = r.rng('turn', s.changes++);
    if (!i) s.board += a.chance(0.7) ? 1 : 2;
    else s.pad += a.pick([-1, 1, 2]);
    s.times[i] += (i ? 7100 - r.level * 290 : 4800 - 230 * (r.level - 1)) + a.int(550);
    r.wait(Math.max(1, Math.min(...s.times) - r.elapsed));
  },
  act(r, input) {
    const s = r.state,
      d = choice(input, 4);
    if (d < 0 || !s.cups.length) return;
    const j = s.at + [-s.n, 1, s.n, -1][(((s.pad + d) % 4) + 4) % 4];
    if (!s.open[j]) {
      s.bumps++;
      r.judge(false, 0, 'Hedge');
      return;
    }
    s.at = j;
    if (!s.cups.includes(j)) {
      r.attempts++;
      r.correct++;
      return;
    }
    s.cups = s.cups.filter((i) => i !== j);
    r.judge(true, Math.max(50, 390 - 8 * s.bumps) / s.total, 'Delivered');
    if (!s.cups.length) r.wait(800);
  },
};
