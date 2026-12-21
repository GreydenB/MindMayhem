import { type Rules, range, choice } from '../engine.js';
type Trial = {
  tileCount: number;
  max: number;
  board: { gridSize: number; targets: Set<number> };
  picked: Set<number>;
  trialErrors: number;
  phase: 'show' | 'recall' | 'review';
};
export const rules: Rules<Trial> = {
  dailyRounds: 8,
  init(r) {
    const prev = r.state;
    const tileCount = r.progressive ? 4 + r.round : prev ? prev.tileCount : r.daily ? 4 : Math.min(7, 3 + Math.floor((r.tier - 1) / 2));
    const gridSize = tileCount <= 4 ? 3 : tileCount <= 7 ? 4 : 5;
    r.wait(Math.max(600, 1250 - (r.round + 1) * 40 - (r.level - 1) * 55));
    return {
      tileCount,
      max: prev?.max ?? tileCount,
      board: {
        gridSize,
        targets: new Set(
          r
            .rng()
            .shuffle(range(gridSize ** 2))
            .slice(0, tileCount),
        ),
      },
      picked: new Set(),
      trialErrors: 0,
      phase: 'show',
    };
  },
  act(r, input) {
    const s = r.state,
      i = choice(input, s.board.gridSize ** 2);
    if (s.phase !== 'recall' || i < 0 || s.picked.has(i)) return;
    s.picked.add(i);
    const ok = s.board.targets.has(i);
    r.judge(ok, 35);
    if (!ok) s.trialErrors++;
    if (s.trialErrors >= 2 || s.picked.size - s.trialErrors === s.tileCount) {
      if (!s.trialErrors) r.points += s.tileCount * 15;
      s.phase = 'review';
      r.wait(650);
    }
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'show') {
      s.phase = 'recall';
      r.ready();
      return;
    }
    s.max = Math.max(s.max, s.tileCount);
    if (!r.progressive) {
      const cap = r.daily ? 11 : Math.min(11, 6 + Math.floor(r.tier / 2));
      s.tileCount = Math.min(cap, Math.max(3, s.tileCount +
        (s.trialErrors === 0 ? 1 : s.trialErrors >= 2 ? -1 : 0)));
    }
    if (r.round < 7) {
      r.next();
      return;
    }
    r.finish('Completed 8 spatial grids, reaching ' + s.max + '-tile matrices!', {
      levelReached: s.max - 2,
      avgResponseMs: undefined,
      metrics: [
        { label: 'Max Tiles', value: String(s.max) },
        { label: 'Correct Tiles', value: String(r.correct) },
        { label: 'Errors', value: String(r.attempts - r.correct) },
      ],
    });
  },
};
