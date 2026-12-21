import { type Rules, range, choice } from '../engine.js';
export const tools = ['Sand', 'Stain', 'Polish', 'Seal', 'Drill', 'Saw'];
export const pieces = ['Chair', 'Table', 'Shelf', 'Stool', 'Crate', 'Plank', 'Beam', 'Panel'];
type Order = {
  steps: number[][];
  objects: number[];
  tool: number;
  index: number;
  phase: 'plan' | 'work' | 'done';
  errors: number;
  bonus: number;
  last: number;
};
export const rules: Rules<Order> = {
  chime: 294,
  decisions: 16,
  dailyRounds: 4,
  init(r) {
    const a = r.rng(),
      n = r.rulesVersion < 11
        ? Math.min(8, 3 + r.round + Math.floor((r.level - (r.rulesVersion < 8 ? 1 : r.round % 2)) / 2))
        : Math.min(8, 2 + Math.floor((r.level - 1 + r.round * 1.5) / 2)),
      pool = a.shuffle(range(8));
    return {
      steps: pool.slice(0, n).map((i) => [a.int(i >= 5 ? 6 : 5), i]),
      objects: a.shuffle(pool.slice(0, n + 2)),
      tool: -1,
      index: 0,
      errors: 0,
      bonus: 0,
      last: -1,
      phase: 'plan',
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.phase === 'plan' && input === 'ready') {
      s.phase = 'work';
      s.bonus = r.untimed ? 60 : Math.max(0, 90 - Math.floor(r.elapsed / 140));
      r.ready();
      return;
    }
    if (s.phase !== 'work') return;
    if (input.startsWith('t')) {
      s.tool = choice(input.slice(1), 6);
      return;
    }
    const i = choice(input, 8);
    if (s.tool < 0 || !s.objects.includes(i)) return;
    const [tool, item] = s.steps[s.index],
      ok = tool === s.tool && item === i;
    r.judge(ok, 0, ok ? tools[tool] + ' · ' + pieces[item] : 'Try ' + tools[tool] + ' · ' + pieces[item]);
    s.last = i;
    s.tool = -1;
    r.ready();
    if (!ok) {
      s.errors++;
      if (!r.untimed && s.errors >= 3) {
        s.phase = 'done';
        if (s.index > 0) {
          r.points += Math.max(
            0,
            Math.round((s.index / s.steps.length) * (170 + r.round * 25) - 45 * s.errors),
          );
        }
        r.flash(false, '3 misses · moving on');
        r.wait(900);
      }
      return;
    }
    if (++s.index === s.steps.length) {
      s.phase = 'done';
      r.points += Math.max(40, 210 + r.round * 35 + s.bonus - 25 * s.errors);
      r.wait(800);
    }
  },
  alarm(r) {
    if (r.round === 3) r.finish('Four orders finished with ' + (r.attempts - r.correct) + ' misses.');
    else r.next();
  },
};
