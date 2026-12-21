import { type Rules, range, choice } from '../engine.js';
type Tray = {
  n: number;
  open: boolean[];
  cups: number[];
  delivery?: { tile: number; time: number };
  at: number;
  board: number;
  changes: number;
  moves: number;
  bumps: number;
  total: number;
};

function turnDelay(level: number) {
  return 4800 - 230 * (level - 1);
}

export const rules: Rules<Tray> = {
  chime: 880,
  dailyRounds: 3,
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
    if (!r.untimed) r.wait(turnDelay(r.level));
    return { n, open, cups, at, board: 0, changes: 0, moves: 0, bumps: 0, total: count };
  },
  alarm(r) {
    const s = r.state;
    if (!s.cups.length) {
      if (r.round === 2) r.finish('All three gardens served.');
      else r.next();
      return;
    }
    if (s.changes >= 10) {
      r.attempts += s.cups.length;
      s.cups = [];
      r.flash(false, 'Time up · next garden');
      r.wait(800);
      return;
    }
    const a = r.rng('turn', s.changes++);
    s.board += a.chance(0.7) ? 1 : 2;
    r.wait(turnDelay(r.level) + a.int(550));
  },
  act(r, input) {
    const s = r.state,
      d = choice(input, 4);
    if (d < 0 || !s.cups.length) return;
    // Keys always use garden coordinates. The view rotates the entire garden.
    const j = s.at + [-s.n, 1, s.n, -1][d];
    if (!s.open[j]) {
      s.bumps++;
      r.judge(false, 0, s.bumps >= 8 ? '8 bumps · next garden' : 'Hedge');
      if (s.bumps >= 8) {
        r.attempts += s.cups.length;
        s.cups = [];
        r.wait(800);
      }
      return;
    }
    s.at = j;
    // Move the garden with the player in self-paced training.
    if (r.untimed && ++s.moves % (12 - Math.floor(r.level / 2)) === 0) {
      s.board += r.rng('turn', s.changes++).chance(0.7) ? 1 : 2;
    }
    if (!s.cups.includes(j)) {
      r.attempts++;
      r.correct++;
      return;
    }
    s.delivery = { tile: j, time: r.now };
    s.cups = s.cups.filter((i) => i !== j);
    r.judge(true, Math.max(50, 390 - 8 * s.bumps) / s.total, 'Delivered');
    if (!s.cups.length) r.wait(800);
  },
};
