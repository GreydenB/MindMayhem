import { choice, range, type Random, type Rules } from '../engine.js';

export const places = ['Briarwick', 'Shellhaven', 'Frostbell', 'Highmeadow'];
export const questions = 8;
export const descent = 1550;
export const reveal = descent + 1250;
export type Site = { x: number; z: number };
export type Plot = Site & {
  kind: 'mill' | 'clock' | 'cottage' | 'beacon' | 'chapel';
  roof: number;
  yaw: number;
};
export type Observer = Site & { yaw: number; plot: number };
export type Village = {
  theme: number;
  stage: number;
  river: number;
  bearing: number;
  plots: Plot[];
  people: Observer[];
  answer: number;
  artSeed: string;
};

// North is -Z. Keep the square clear, with a different focal building
// down each sightline. The river occupies the gap between streets.
export function village(rng: Random, level: number, theme: number, legacy = false): Village {
  const stage = level <= 2 ? 0 : level <= 5 ? 1 : level <= 8 ? 2 : 3;
  const jitter = (a: number) => ((rng.int(201) - 100) * a) / 100;
  const wide = stage === 3;
  const depth = wide ? 9.5 : 8.45;
  const span = wide ? 12.2 : 10;
  const river = (wide ? 6.1 : 5) * rng.pick([-1, 1]);
  const sites = [
    [0, -depth],
    [span, 0],
    [0, depth],
    [-span, 0],
    ...rng
      .shuffle([
        [-span + 1, -depth + 1],
        [span - 1, -depth + 1],
        [-span + 1, depth - 1],
        [span - 1, depth - 1],
      ])
      .slice(0, [0, 2, 4, 4][stage]),
  ];
  if (wide) {
    const x = Math.sign(river) * -6;
    sites.push([x, -depth + 1], [x, depth - 1]);
  }
  const colors = rng.shuffle(range(6));
  const special = rng.shuffle(stage === 0 ? [0, 1, 3] : range(4));
  let cottage = 0;
  const plots: Plot[] = sites.map(([a, b], i) => {
    const sway = i >= 8 ? 0.24 : stage >= 2 ? 0.79 : stage === 1 ? 0.5 : 0.28;
    const x = a + jitter(sway),
      z = b + jitter(sway);
    const kind =
      i === special[0]
        ? theme === 1
          ? 'beacon'
          : 'mill'
        : i === special[1]
          ? 'clock'
          : i === 4
            ? 'chapel'
            : 'cottage';
    return {
      x,
      z,
      kind,
      roof: colors[(kind === 'cottage' ? cottage++ : i) % colors.length],
      yaw: Math.atan2(-x, -z) + jitter(stage < 2 ? 0.06 : 0.34),
    };
  });

  // Diagonals face the corner lots. At higher tiers, neighboring views
  // share scenery, but never the same building at the centre of the lens.
  const corners = range(Math.min(4, plots.length - 4)).map((i) => i + 4);
  let neighbor = rng.pick([1, 3]);
  const vantage = (plot: number, centered = false) => {
    const lot = plots[plot];
    const angle = Math.atan2(lot.x, -lot.z);
    const r = (plot >= 4 ? 3.6 : 2.96) + (centered ? 0 : jitter(0.44));
    const offset = centered ? 0 : jitter(stage === 0 ? 0.15 : 0.48);
    const x = Math.sin(angle) * r + Math.cos(angle) * offset;
    const z = -Math.cos(angle) * r + Math.sin(angle) * offset;
    const yaw = Math.atan2(lot.x - x, z - lot.z) + (centered ? 0 : jitter([0, 0.06, 0.15, 0.195][stage]));
    return { x, z, yaw, plot };
  };
  const diagonals = () => corners.filter((i) => plots[i].x * plots[neighbor].x > 0);
  // An extra row of houses can obscure one of the two diagonal views.
  // In that case use the two corner streets on the other bank.
  if (
    wide &&
    diagonals().some((i) =>
      plots.slice(8).some((p) => {
        const { x, z } = plots[i];
        return x * p.x > 0 && Math.abs(x * p.z - z * p.x) / Math.hypot(x, z) < 3.12;
      }),
    )
  )
    neighbor = 4 - neighbor;
  const order =
    stage === 0
      ? range(4)
      : stage === 1
        ? [...rng.shuffle(range(4)).slice(0, 3), rng.pick(corners)]
        : [neighbor, rng.pick([0, 2]), ...diagonals()];
  const choices = rng.shuffle(order);
  const extra = rng
    .shuffle(
      range(4)
        .concat(corners)
        .filter((i) => !order.includes(i)),
    )
    .slice(0, stage);
  const positions = [...choices, ...extra];
  // Keep hats separate, even in the crowded square. Reject a perspective
  // if another facade falls in front of the landmark. The centre of each
  // radial lane is always clear, so generation has a bounded fallback.
  const crowded = (people: Observer[]) =>
    people.some((p, i) => {
      if (p.plot >= 4 && Math.abs(p.x - river) < 1.78) return true;
      const dx = plots[p.plot].x - p.x,
        dz = plots[p.plot].z - p.z;
      return (
        people
          .slice(0, i)
          .some((q) => Math.hypot(p.x - q.x, p.z - q.z) < 1.5 || Math.cos(p.yaw - q.yaw) > Math.cos(0.3)) ||
        (i < 4 &&
          plots.some((q, j) => {
            if (j === p.plot) return false;
            const x = q.x - p.x,
              z = q.z - p.z,
              along = x * dx + z * dz;
            return (
              along > 0 && along < dx * dx + dz * dz && Math.abs(dx * z - dz * x) < 2.6 * Math.hypot(dx, dz)
            );
          }))
      );
    });
  let people = positions.map((i) => vantage(i));
  for (let attempt = 1; attempt <= 4 && crowded(people); attempt++) {
    people = positions.map((i) => vantage(i, attempt === 4));
  }
  const answer = rng.int(4),
    artSeed = String(rng.int(0x100000000));
  // Rotate the overview a little farther at each tier within a landscape
  // stage. Keep the first view aligned with the cardinal directions.
  const bearing = legacy
    ? stage === 0 ? 0 : rng.pick([0, Math.PI]) + jitter(stage === 1 ? 0.18 : 0.4)
    : (stage === 0 ? 0 : rng.pick([0, Math.PI])) + (level - 1) * 0.05 * rng.pick([-1, 1]);
  return { theme, stage, river, plots, people, answer, artSeed, bearing };
}

type Question = { town: Village; picked: number };
export const rules: Rules<Question> = {
  chime: 620,
  init(r) {
    const tour = r.rng('tour', 0).shuffle(range(places.length));
    return { town: village(r.rng(), r.level, tour[r.round % tour.length], r.rulesVersion < 8), picked: -1 };
  },
  act(r, input) {
    const picked = choice(input, 4);
    if (picked < 0 || r.state.picked !== -1) return;
    r.state.picked = picked;
    // No time pressure at first. Even at tier ten a correct answer
    // always earns at least 100 of the possible 125 points.
    const share = Math.max(0, r.level - 2) / 8;
    const delay = Math.min(1, Math.max(0, (r.elapsed - 3200) / 12000));
    r.judge(picked === r.state.town.answer, 125 - 25 * share * delay);
    r.wait(reveal);
  },
  alarm(r) {
    if (r.round + 1 === questions) r.finish(r.correct + ' of ' + questions + ' views matched');
    else r.next();
  },
};
