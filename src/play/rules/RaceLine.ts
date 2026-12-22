import { type Rules, choice } from '../engine.js';
type Car = { x: number; y: number; direction: number };
type Grid = { center: number; cars: Car[]; limit: number };

// Place each pair on opposite sides of the target. Distances are percentages
// of the road, excluding the stands. Rotating the lattice preserves spacing.
const inner = [
  [1, 0],
  [0, 1],
  [1, 1],
  [-1, 1],
];
const outer = [
  [2, 0],
  [0, 2],
  [2, 1],
  [-2, 1],
  [1, 2],
  [-1, 2],
];
export const rules: Rules<Grid> = {
  duration: 45000,
  rounds: 25,
  dailyRounds: 42,
  init(r) {
    const a = r.rng(),
      center = a.int(4),
      level = r.level;
    const count = 2 + Number(level >= 3) + Number(level >= 6) + Number(level >= 9);
    const near = a.shuffle(inner);
    const vectors = near.slice(0, 2).concat(a.shuffle([...near.slice(2), ...outer]).slice(0, count - 2));
    const angle = ((a.int(29) - 14) * Math.PI) / 180,
      gap = 18.5 - level * 0.19;
    const offsets = vectors.map(([x, y]) => [
      (x * Math.cos(angle) - y * Math.sin(angle)) * gap,
      (x * Math.sin(angle) + y * Math.cos(angle)) * gap,
    ]);
    const origin = (axis: number) => {
      const pad = 10 + Math.max(...offsets.map((pair) => Math.abs(pair[axis])));
      return pad + ((100 - pad * 2) * a.int(101)) / 100;
    };
    const x = origin(0),
      y = origin(1);
    const flank = a.chance(0.30 + 0.047 * level) ? (center + 2) % 4 : center;
    const cars: Car[] = [{ x, y, direction: center }];
    for (const [dx, dy] of offsets) {
      for (const sign of [-1, 1]) {
        const direction = level >= 3 && a.chance(level * 0.076) ? a.int(4) : flank;
        cars.push({ x: x + sign * dx, y: y + sign * dy, direction });
      }
    }
    const limit = r.dailyWindow(2400 - 65 * level - Math.max(0, level - 6) * 100, 2400, 1800);
    if (!r.untimed) r.wait(limit);
    return { center, cars, limit };
  },
  act(r, input) {
    if (choice(input, 4) < 0) return;
    r.rapid(+input === r.state.center, 26);
    r.next();
  },
  alarm(r) {
    r.timeout('Missed');
  },
  end(r) {
    const acc = r.attempts ? r.correct / r.attempts : 0;
    const bonus = Math.round(r.correct * 12 * acc);
    r.points += bonus;
    r.finish(r.correct + ' right (' + Math.round(acc * 100) + '% accuracy)', {
      levelReached: r.tier + Math.floor(r.correct / 8),
      metrics: [
        { label: 'Correct', value: String(r.correct) },
        { label: 'Accuracy', value: Math.round(acc * 100) + '%' },
        { label: 'Best streak', value: String(r.best) },
      ],
    });
  },
};
