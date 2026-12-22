import { type Rules, type Run, choice } from '../engine.js';
type Shelf = { bottles: number[][]; target: number; phase: 'study' | 'shut' | 'find' | 'review' };
function closeShutters(r: Run<Shelf>) {
  r.state.phase = 'shut';
  r.wait(330);
}
export const rules: Rules<Shelf> = {
  chime: 622,
  duration: 45000,
  rounds: 12,
  dailyRounds: 14,
  init(r) {
    const a = r.rng(),
      n = 2 + r.level;
    const bottles = r.round ? r.state.bottles : [];
    // Grow the shelf during study. Only the selected bottle changes behind the shutter.
    while (bottles.length < n) bottles.push([a.int(6), a.int(3), a.int(4), a.int(3)]);
    if (!r.untimed) {
      const study = r.dailyWindow(Math.max(440, 1190 - r.level * 67), 1200, 900);
      r.wait(r.round ? study : 2600 - r.level * 98);
    }
    return {
      bottles,
      target: -1,
      phase: 'study',
    };
  },
  alarm(r) {
    const s = r.state,
      a = r.rng('change');
    switch (s.phase) {
      case 'study':
        closeShutters(r);
        break;
      case 'shut': {
        s.target = a.int(s.bottles.length);
        const b = s.bottles[s.target],
          k = a.int(Math.min(4, 1 + Math.floor(r.level / 2))),
          n = [6, 3, 4, 3][k];
        b[k] = (b[k] + (r.level < 5 ? Math.floor(n / 2) : 1)) % n;
        s.phase = 'find';
        r.ready();
        if (!r.untimed) r.wait(r.dailyWindow(3800 - 188 * r.level, 3650, 2500));
        break;
      }
      case 'find':
        r.judge(false, 0, 'Too slow');
        s.phase = 'review';
        r.wait(460);
        break;
      case 'review':
        r.next();
    }
  },
  act(r, input) {
    if (r.untimed && r.state.phase === 'study' && input === 'ready') return closeShutters(r);
    const s = r.state,
      i = choice(input, s.bottles.length);
    if (i < 0 || s.phase !== 'find') return;
    r.rapid(i === s.target, 80);
    s.phase = 'review';
    r.wait(460);
  },
};
