import { type Rules, range, choice } from '../engine.js';
export const guards = ['Rook', 'Bishop', 'Knight', 'Queen'];
type Court = {
  n: number;
  pos: number;
  turn: number;
  key: number;
  exit: number;
  loops: number[][];
  walls: number[];
  par: number;
  done: boolean;
};
const templates = [
  [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
  ],
  [
    [0, 2],
    [2, 0],
    [4, 2],
    [2, 4],
  ],
  [
    [0, 1],
    [2, 0],
    [3, 2],
    [1, 3],
  ],
  [
    [0, 1],
    [1, 0],
    [3, 0],
    [4, 1],
    [4, 4],
    [0, 4],
  ],
];
export function at(loop: number[], turn: number) {
  return loop[turn % loop.length];
}
function step(s: Court, pos: number, t: number, key: number, d: number) {
  const to = pos + [-s.n, 1, s.n, -1, 0][d];
  if (
    to < 0 ||
    to >= s.n * s.n ||
    Math.abs((to % s.n) - (pos % s.n)) > 1 ||
    s.walls.includes(to) ||
    s.loops.some((l) => at(l, t) === to) ||
    (to === s.exit && key >= 0)
  )
    return;
  return { pos: to, turn: t + 1, key: to === key ? -1 : key, hit: s.loops.some((l) => at(l, t + 1) === to) };
}
export function solve(s: Court) {
  const q = [{ pos: s.pos, turn: 0, key: s.key, path: [] as number[] }],
    seen = new Set<string>();
  for (const node of q) {
    const { pos, turn, key, path } = node;
    if (pos === s.exit) return path;
    const id = [pos, turn % 12, key].join();
    if (seen.has(id)) continue;
    seen.add(id);
    for (let d = 0; d < 5; d++) {
      const m = step(s, pos, turn, key, d);
      if (m && !m.hit) q.push({ ...m, path: [...path, d] });
    }
  }
  return [];
}
export const rules: Rules<Court> = {
  chime: 349,
  init(r) {
    const a = r.rng(),
      level = r.level + r.round,
      n = Math.min(8, 5 + Math.floor(level / 3)),
      count = Math.min(4, 1 + Math.floor(level / 3));
    const pos = n * (n - 1),
      exit = n - 1;
    for (let tries = 0; tries < 500; tries++) {
      const lanes = new Set([pos, exit]),
        loops: number[][] = [];
      for (let i = 0; i < count; i++) {
        const points =
          i === 0 && level > 4
            ? [
                [0, 0],
                [2, 0],
                [4, 0],
                [4, 3],
                [2, 3],
                [0, 3],
              ]
            : templates[i];
        const x = a.int(n - Math.max(...points.map((p) => p[0]))),
          y = a.int(n - Math.max(...points.map((p) => p[1])));
        let steps = points.map(([u, v]) => x + u + n * (y + v));
        if (a.int(2)) steps.reverse();
        const offset = a.int(steps.length);
        steps = steps.slice(offset).concat(steps.slice(0, offset));
        if (
          steps.includes(pos) ||
          steps.includes(exit) ||
          loops.some((l) => range(12).some((t) => at(l, t) === at(steps, t)))
        )
          break;
        loops.push(steps);
        steps.forEach((v, k) => {
          lanes.add(v);
          if (i === 2) return;
          const w = at(steps, k + 1),
            stride = Math.sign((w % n) - (v % n)) + n * Math.sign(Math.floor(w / n) - Math.floor(v / n));
          for (let z = v + stride; z !== w; z += stride) lanes.add(z);
        });
      }
      if (loops.length !== count) continue;
      const free = a.shuffle(range(n * n).filter((i) => !lanes.has(i)));
      const key =
        level >= 4
          ? (free.splice(
              Math.max(
                0,
                free.findIndex((i) => i % n < n / 2 && i < (n * n) / 2),
              ),
              1,
            )[0] ?? -1)
          : -1;
      if (level >= 4 && key < 0) continue;
      const s = {
        pos,
        turn: 0,
        key,
        n,
        exit,
        loops,
        walls: free.slice(0, Math.floor(level * 0.65)),
        par: 0,
        done: false,
      };
      s.par = solve(s).length;
      if (s.par) return s;
    }
    throw Error('Could not lay out the court');
  },
  act(r, input) {
    const s = r.state,
      d = input === 'wait' ? 4 : choice(input, 4);
    if (d < 0 || s.done) return;
    const next = step(s, s.pos, s.turn, s.key, d);
    if (!next) {
      r.flash(false, 'Blocked');
      return;
    }
    if (s.key >= 0 && next.key < 0) r.flash(true, 'Unlocked');
    Object.assign(s, next);
    if (next.hit || s.pos === s.exit) {
      s.done = true;
      r.judge(!next.hit, Math.max(120, 290 - (s.turn - s.par) * 12), next.hit ? 'Captured' : 'Escaped');
      r.wait(930);
    }
  },
  alarm(r) {
    if (r.round === 3) r.finish(r.correct + ' of 4 courts escaped');
    else r.next();
  },
};
