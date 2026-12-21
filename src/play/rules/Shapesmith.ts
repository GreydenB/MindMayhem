import { dailyTier, type Rules, range, choice } from '../engine.js';
type Point = [number, number];
// Clockwise outer edges. An optional pair after the end point describes
// a quadratic control. Internal seams share one slightly off-centre hub.
type Edge = [number, number, number?, number?];
export const forms: [string, Point, Edge[]][] = [
  [
    'Triangle',
    [46, 60],
    [
      [48, 6],
      [96, 89],
      [6, 89],
    ],
  ],
  [
    'Square',
    [44, 54],
    [
      [9, 9],
      [91, 9],
      [91, 91],
      [9, 91],
    ],
  ],
  [
    'Rectangle',
    [58, 44],
    [
      [3, 19],
      [97, 19],
      [97, 81],
      [3, 81],
    ],
  ],
  [
    'Hexagon',
    [43, 47],
    [
      [28, 9],
      [72, 9],
      [96, 50],
      [72, 91],
      [28, 91],
      [4, 50],
    ],
  ],
  [
    'Moon shell',
    [52, 52],
    [
      [8, 50, 8, 84],
      [35, 9, 4, 24],
      [79, 15, 54, 2],
      [95, 58, 99, 29],
      [65, 91, 90, 85],
      [25, 90, 42, 102],
    ],
  ],
  [
    'Fox',
    [48, 49],
    [
      [8, 6],
      [41, 25],
      [65, 24],
      [92, 5],
      [85, 47],
      [95, 60],
      [50, 96],
      [5, 59],
      [16, 46],
    ],
  ],
  [
    'Cat',
    [51, 51],
    [
      [13, 6, 6, 36],
      [37, 23],
      [63, 23, 50, 18],
      [88, 6],
      [94, 61, 93, 32],
      [50, 93, 92, 94],
      [7, 60, 6, 94],
    ],
  ],
  [
    'Hound',
    [49, 46],
    [
      [4, 62, 13, 65],
      [12, 21],
      [38, 10],
      [65, 11],
      [90, 25],
      [97, 62],
      [78, 60],
      [54, 92, 76, 93],
      [23, 60, 19, 90],
    ],
  ],
  [
    'Sailboat',
    [50, 64],
    [
      [4, 60],
      [18, 60],
      [49, 5],
      [54, 3],
      [85, 59, 85, 27],
      [97, 59],
      [79, 86],
      [20, 86],
    ],
  ],
  [
    'Swift',
    [48, 51],
    [
      [2, 25],
      [42, 39],
      [74, 3],
      [68, 34],
      [90, 36, 80, 30],
      [99, 46],
      [82, 49],
      [50, 87, 65, 84],
      [28, 57],
      [6, 58],
    ],
  ],
  [
    'Crystal',
    [52, 54],
    [
      [8, 39],
      [32, 8],
      [48, 27],
      [66, 4],
      [76, 36],
      [96, 28],
      [85, 69],
      [56, 98],
      [24, 80],
    ],
  ],
];
export function split(id: number, n: number, start: number) {
  const [, hub, edges] = forms[id],
    len = edges.length;
  return range(n).map((i) => {
    const j = start + Math.floor((i * len) / n),
      k = start + Math.floor(((i + 1) * len) / n);
    const [x, y] = edges[j % len],
      ends = range(k - j).map((t) => edges[(j + t + 1) % len]);
    const contour = ends
      .map(([a, b, c, d]) => (c === undefined ? 'L' : 'Q' + c + ' ' + d + ' ') + a + ' ' + b)
      .join('');
    const pts = [hub, [x, y], ...ends];
    const mean = (axis: 0 | 1) => pts.reduce((sum, v) => sum + v[axis], 0) / pts.length;
    return {
      d: 'M' + hub.join(' ') + 'L' + x + ' ' + y + contour + 'Z',
      cx: mean(0),
      cy: mean(1),
      edges: ends.length,
    };
  });
}
type Inlay = {
  id: number;
  pieces: ReturnType<typeof split>;
  order: number[];
  angles: number[];
  minimum: number[];
  turns: number[];
  penalties: number;
  bonus: number;
  locked: boolean[];
  pick: number;
  errors: number;
};
export function speedBonus(s: Inlay, elapsed: number) {
  return Math.max(0, 40 - Math.floor(elapsed / (550 + 80 * s.pieces.length)));
}
function buildRules(updated: boolean): Rules<Inlay> {
  return {
    chime: 494,
    decisions: 20,
    dailyRounds: 4,
    init(r) {
      const a = r.rng(),
        set = r.rng('set', 0).shuffle([4, 5, 6, 7, 8, 9, 10]);
      let id = r.round === 0 ? a.int(4) : set[r.round - 1];
      let n = Math.min(forms[id][2].length, 3 + r.round + Math.floor(r.level / 3));
      if (updated && r.rulesVersion >= 8 && r.round > 0) {
        // Each tier adds one piece across the three larger frames. Allocate
        // the largest first so a short outline never silently caps a puzzle.
        for (let round = 3; round >= r.round; round--) {
          // Reserve the same shape for each future board on every pass.
          const level = r.progressive ? dailyTier(round, 4) : r.level;
          n = 3 + round + Math.floor((level + round - 2) / 3);
          const index = set.findIndex((shape) => forms[shape][2].length >= n);
          id = set.splice(index, 1)[0];
        }
      }
      const pieces = split(id, n, a.int(forms[id][2].length)),
        order = a.shuffle(range(n)),
        angles = range(n).map(() => 45 * (a.int(7) + 1));
      return {
        id,
        pieces,
        order,
        angles,
        minimum: angles.map((a) => Math.min(a, 360 - a) / 45),
        turns: range(n).fill(0),
        penalties: r.state?.penalties ?? 0,
        bonus: r.state?.bonus ?? 0,
        locked: range(n).map(() => false),
        pick: order[0],
        errors: 0,
      };
    },
    act(r, input) {
      const s = r.state;
      if (s.pick < 0) return;
      if (input === 'left' || input === 'right') {
        if (updated && ++s.turns[s.pick] > s.minimum[s.pick] && !r.untimed) {
          s.penalties += 8;
          r.points -= 8;
          r.flash(false, 'Extra turn −8');
        }
        s.angles[s.pick] += input === 'left' ? -45 : 45;
        return;
      }
      if (input.startsWith('p')) {
        const i = choice(input.slice(1), s.pieces.length);
        if (i >= 0 && !s.locked[i]) s.pick = i;
        return;
      }
      const i = choice(input, s.pieces.length);
      if (i < 0 || s.locked[i]) return;
      const ok = i === s.pick && s.angles[i] % 360 === 0;
      if (!ok) {
        s.errors++;
        r.judge(
          false,
          0,
          !r.untimed && s.errors >= 5
            ? '5 misses · next frame'
            : i === s.pick
              ? 'Rotate the stone'
              : 'Try a different seam',
        );
        if (!r.untimed && s.errors >= 5) {
          s.pick = -1;
          r.wait(960);
        }
        return;
      }
      r.judge(true, Math.ceil(278 / s.pieces.length), 'Locked');
      s.locked[i] = true;
      s.pick = s.order.find((k) => !s.locked[k]) ?? -1;
      if (s.pick === -1) {
        if (updated && !r.untimed) {
          const bonus = speedBonus(s, r.elapsed);
          r.points += bonus;
          s.bonus += bonus;
          r.flash(true, 'Inlay complete · Speed +' + bonus);
        }
        r.wait(960);
      }
    },
    alarm(r) {
      if (r.round === 3)
        r.finish(
          'Four mosaics complete.',
          updated
            ? {
                score: Math.max(0, r.points),
                metrics: [
                  ...(r.untimed ? [{ label: 'Placements', value: String(r.correct) }] : [
                    { label: 'Extra turns', value: '−' + r.state.penalties },
                    { label: 'Speed', value: '+' + r.state.bonus },
                  ]),
                ],
              }
            : {},
        );
      else r.next();
    },
  };
}
export const legacyRules = buildRules(false);
export const rules = buildRules(true);
