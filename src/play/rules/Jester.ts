import { type Rules, type Random, type Run, range, choice } from '../engine.js';
export const guards = ['Rook', 'Bishop', 'Knight', 'Queen'];
export const stepMs = 480;
type Capture = { guard: number; from: number; kind: 'meeting' | 'swap' };
type Court = {
  n: number;
  start: { pos: number; key: number };
  chance: 1 | 2;
  pos: number;
  turn: number;
  key: number;
  exit: number;
  loops: number[][];
  walls: number[];
  par: number;
  phase: 'plan' | 'run' | 'done';
  route: number[];
  stepAt: number;
  capture?: Capture;
};

// Waypoints describe full chess moves. A turn traverses only one square.
// The knight always travels the long axis first, even on reversed patrols.
const patrols = [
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
    [1, 4],
    [3, 3],
    [5, 2],
    [4, 0],
    [2, 1],
    [0, 2],
  ],
  [
    [0, 1],
    [1, 0],
    [3, 0],
    [4, 1],
    [4, 3],
    [3, 4],
    [1, 4],
    [0, 3],
  ],
];
const longRook = [
  [0, 0],
  [4, 0],
  [4, 2],
  [0, 2],
];
export function at(loop: number[], turn: number) {
  return loop[turn % loop.length];
}
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

function patrol(a: Random, n: number, k: number, level: number) {
  const points = [...(k === 0 && level > 4 ? longRook : patrols[k])];
  if (a.int(2)) {
    if (k === 2)
      points.forEach(([x, y], i) => {
        points[i] = [5 - x, y];
      });
    else points.reverse();
  }
  const flip = a.int(2);
  const offset = a.int(points.length);
  const [width, height] = [0, 1].map((axis) => Math.max(...points.map((p) => p[axis])));
  const ox = a.int(n - (flip ? height : width)),
    oy = a.int(n - (flip ? width : height));
  const cells: number[] = [];
  for (let i = 0; i < points.length; i++) {
    let [x, y] = points[(i + offset) % points.length];
    const [u, v] = points[(i + offset + 1) % points.length];
    const horizontal = Math.abs(u - x) > Math.abs(v - y);
    while (u !== x || v !== y) {
      cells.push(ox + (flip ? y : x) + n * (oy + (flip ? x : y)));
      if (k !== 2) {
        x += Math.sign(u - x);
        y += Math.sign(v - y);
      } else if (horizontal ? x !== u : y === v) x += Math.sign(u - x);
      else y += Math.sign(v - y);
    }
  }
  return cells;
}
// Keep crossings readable and pieces separate over the entire joint period.
function compatible(a: number[], b: number[]) {
  const period = gcd(a.length, b.length);
  for (let i = 0; i < a.length; i++) {
    const j = b.indexOf(a[i]);
    if (j < 0) continue;
    if ((i - j) % period === 0) return false;
    const next = at(a, i + 1);
    if (at(b, j + 1) === next || at(b, j + b.length - 1) === next) return false;
  }
  return true;
}
export function destination(s: Court, pos: number, d: number) {
  const to = pos + [-s.n, 1, s.n, -1, 0][d];
  if (to < 0 || to >= s.n * s.n || Math.abs((to % s.n) - (pos % s.n)) > 1 || s.walls.includes(to)) return -1;
  return to;
}

// Treat every patrol square as impassable and the arch as unlocked.
// If the exit is still reachable, even a long detour can avoid all guards.
function bypassesPatrols(s: Court) {
  const blocked = new Set(s.loops.flat());
  const reached = new Set([s.pos]);
  for (const pos of reached) {
    for (let d = 0; d < 4; d++) {
      const to = destination(s, pos, d);
      if (to < 0 || blocked.has(to)) continue;
      if (to === s.exit) return true;
      reached.add(to);
    }
  }
  return false;
}

// Both sides move together. A vacated square is safe unless we cross
// head-on along the same edge. That contact precedes any landing.
function contact(s: Court, from: number, to: number, t: number): Capture | undefined {
  let meeting: Capture | undefined;
  for (const [guard, loop] of s.loops.entries()) {
    const next = at(loop, t + 1);
    if (next === from && at(loop, t) === to) return { guard, from, kind: 'swap' };
    if (next === to) meeting = { guard, from, kind: 'meeting' };
  }
  return meeting;
}

// Search the same single-square timeline used during playback. Waiting
// can lead to a new safe route until every patrol returns to the same phase.
export function solve(s: Court) {
  const period = s.loops.reduce((a, l) => (a / gcd(a, l.length)) * l.length, 1);
  const q = [{ pos: s.pos, turn: s.turn, key: s.key, path: [] as number[] }];
  const seen = new Set<number>();
  for (const { pos, turn, key, path } of q) {
    if (pos === s.exit) return path;
    const id = ((turn % period) * 2 + Number(key >= 0)) * s.n * s.n + pos;
    if (seen.has(id)) continue;
    seen.add(id);
    for (let d = 0; d < 5; d++) {
      const to = destination(s, pos, d);
      if (to < 0 || (key >= 0 && to === s.exit) || contact(s, pos, to, turn)) continue;
      q.push({ pos: to, turn: turn + 1, key: to === key ? -1 : key, path: [...path, d] });
    }
  }
  return [];
}

function startStep(r: Run<Court>) {
  const s = r.state;
  s.stepAt = r.now;
  const hit = contact(s, s.pos, s.route[0], s.turn);
  r.wait(hit?.kind === 'swap' ? stepMs / 2 : stepMs);
}

export const rules: Rules<Court> = {
  chime: 349,
  init(r) {
    const a = r.rng(),
      level = r.level + r.round,
      n = Math.min(8, 5 + Math.floor(level / 3)),
      count = Math.min(4, 1 + Math.floor((level - Number(r.level <= 2)) / 3));
    const pos = n * (n - 1),
      exit = n - 1;
    // Place the longest path first on crowded boards.
    const order = count >= 3 ? [2, 0, 1, 3].slice(0, count) : range(count);
    for (let tries = 0; tries < 500; tries++) {
      const lanes = new Set([pos, exit]),
        loops: number[][] = [];
      for (const k of order) {
        for (let attempt = 0; attempt < 32; attempt++) {
          const steps = patrol(a, n, k, tries < 70 ? level : 1);
          if (steps.includes(pos) || steps.includes(exit) || !loops.every((l) => compatible(l, steps)))
            continue;
          loops[k] = steps;
          for (const v of steps) lanes.add(v);
          break;
        }
        if (!loops[k]) break;
      }
      if (!order.every((k) => loops[k])) continue;
      const free = a.shuffle(range(n * n).filter((v) => !lanes.has(v)));
      const key =
        level < 4
          ? -1
          : free.splice(
              Math.max(
                0,
                free.findIndex((v) => v % n < n / 2 && v < (n * n) / 2),
              ),
              1,
            )[0];
      if (key === undefined) continue;
      // Break both routes around the rim. Pick from the shuffled
      // free tiles to preserve the daily seed and keep every patrol clear.
      const upper = free.find((v) => v < n || v % n === 0);
      const lower = free.find((v) => v >= n * (n - 1) || v % n === n - 1);
      if (upper === undefined || lower === undefined) continue;
      const extra = free.filter((v) => v !== upper && v !== lower);
      const board: Court = {
        start: { pos, key },
        chance: 1,
        pos,
        turn: 0,
        key,
        n,
        exit,
        loops,
        walls: [upper, lower, ...extra.slice(0, Math.max(0, Math.floor(level * 0.65) - 2))],
        par: 0,
        phase: 'plan',
        route: [],
        stepAt: 0,
      };
      if (bypassesPatrols(board)) continue;
      board.par = solve(board).length;
      if (board.par) return board;
    }
    throw Error('Could not lay out the court');
  },
  act(r, input) {
    const s = r.state;
    if (s.phase !== 'plan') return;
    if (input === 'undo') {
      s.route.pop();
      return;
    }
    if (input === 'clear') {
      s.route.length = 0;
      return;
    }
    if (input === 'execute') {
      if (!s.route.length) return;
      s.phase = 'run';
      startStep(r);
      return;
    }
    const d = input === 'wait' ? 4 : choice(input, 4);
    const tip = s.route.at(-1) ?? s.pos;
    if (d < 0 || tip === s.exit) return;
    const to = destination(s, tip, d);
    if (to === -1) {
      r.flash(false, 'Blocked');
      return;
    }
    if (to === s.exit && s.key >= 0 && !s.route.includes(s.key)) {
      r.flash(false, 'Collect the key first');
      return;
    }
    // Never consult the patrols here. A planned step must not reveal a capture.
    s.route.push(to);
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'done') {
      if (s.capture && s.chance === 1) {
        // Turn zero restores every guard to its original patrol square.
        r.state = { ...s, ...s.start, chance: 2, turn: 0, stepAt: 0, phase: 'plan', capture: undefined };
        r.ready();
      } else if (r.round === 3) r.finish(r.correct + ' of 4 courts escaped');
      else r.next();
      return;
    }
    if (s.phase !== 'run') return;
    const to = s.route.shift()!;
    const hit = contact(s, s.pos, to, s.turn);
    s.pos = to;
    s.turn++;
    if (!hit && to === s.key) {
      s.key = -1;
      r.flash(true, 'Unlocked');
    }
    if (hit || to === s.exit) {
      s.phase = 'done';
      s.capture = hit;
      s.route.length = 0;
      // Grade the court once, on escape or the second capture.
      if (!hit) r.judge(true, Math.max(120, 290 - (s.turn - s.par) * (r.level < 4 ? 6 : 12)), 'Escaped');
      else if (s.chance === 1) r.flash(false, 'Captured');
      else r.judge(false, 0, 'Captured');
      r.wait(hit ? 1700 : 1100);
    } else if (s.route.length) {
      startStep(r);
    } else {
      s.phase = 'plan';
      r.ready();
    }
  },
};
