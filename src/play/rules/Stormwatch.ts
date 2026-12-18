import { choice, range, type Rules } from '../engine.js';

export const hazards = ['Hail', 'Tornado', 'Thunderstorm', 'Flood', 'Snowstorm', 'Heatwave'];
export const readings = ['Ice echo', 'Rotation', 'Static', 'River rise', 'Frost', 'Heat'];
export const assets = ['Roads', 'Homes', 'Orchards', 'Instruments'];
export const measures = ['Clear drains', 'Brace roofs', 'Cover trees', 'Shield sensors'];
// Fictional point losses, indexed by event and asset. Joint events add losses.
const damage = [
  [3, 16, 38, 22],
  [24, 45, 12, 18],
  [9, 20, 14, 41],
  [43, 29, 19, 6],
  [30, 35, 17, 8],
  [12, 4, 39, 27],
];
export type Outcome = { events: number[]; losses: number[]; chance: number };
export type Forecast = { rows: Outcome[]; costs: number[]; budget: number; lasting: number };
export function weatherName(row: Outcome) {
  return row.events.map((i) => hazards[i]).join(' + ') || 'Clear';
}
export function forecast(level: number, rng: import('../engine.js').Random): Forecast {
  const [a, b, c] = rng.shuffle(range(hazards.length));
  const odds = 35 + rng.int(6) * 5;
  const scenarios: [number[], number][] =
    level <= 2
      ? [
          [[a], odds],
          [[], 100 - odds],
        ]
      : level < 6
        ? [
            [[a], odds],
            [[b], 80 - odds],
            [[], 20],
          ]
        : [
            [[a], odds - 15],
            [[b], 65 - odds],
            [[a, b], 30],
            [[], 20],
          ];
  // Keep the first and joint rows in place for the two station updates.
  if (level >= 9) scenarios.splice(3, 1, [[c], 15], [[], 5]);
  const rows = scenarios.map(([events, chance]) => ({
    chance,
    events,
    losses: range(4).map((i) => events.reduce((sum, j) => sum + damage[j][i], 0)),
  }));
  const costs = level <= 3 ? [1, 1, 1, 1] : rng.shuffle([1, 2, 2, 3]);
  const lasting = level >= 8 ? rng.int(4) : -1;
  if (lasting >= 0) costs[lasting] = 3;
  return { rows, costs, lasting, budget: level <= 3 ? 1 : level < 8 ? 3 : 4 };
}
export function revised(f: Forecast, direction: number): Forecast {
  return {
    ...f,
    rows: f.rows.map((row, i) => ({
      ...row,
      chance: row.chance + (i === 0 ? 10 : i === 2 ? -10 : 0) * direction,
    })),
  };
}
export function spend(f: Forecast, mask: number) {
  return f.costs.reduce((sum, c, i) => sum + (mask & (1 << i) ? c : 0), 0);
}
export function protectedValue(row: Outcome, mask: number) {
  return row.losses.reduce((v, x, i) => v + (mask & (1 << i) ? x : 0), 0);
}
export function expected(f: Forecast, mask: number) {
  return f.rows.reduce((v, row) => v + (row.chance * protectedValue(row, mask)) / 100, 0);
}
export function strategies(days: Forecast[]) {
  const cache = new Map<number, number>();
  // Tomorrow's station update has two equally likely directions. Maximize
  // separately after each update, then average before today's commitment.
  function future(d: number, built: number): number {
    if (d === days.length || days[d].lasting < 0) return 0;
    const key = d * 16 + built;
    if (!cache.has(key)) {
      const options = [-1, 1].map((delta) => evaluate(d, built, revised(days[d], delta)).best.total);
      cache.set(key, (options[0] + options[1]) / 2);
    }
    return cache.get(key)!;
  }
  function evaluate(d: number, built: number, f: Forecast) {
    const plans = [];
    for (let mask = 0; mask < 16; mask++) {
      if (mask & built || spend(f, mask) > f.budget) continue;
      const carry = built | (f.lasting >= 0 ? mask & (1 << f.lasting) : 0);
      const today = expected(f, built | mask);
      plans.push({ mask, carry, today, total: today + future(d + 1, carry) });
    }
    const best = plans.reduce((a, b) => (a.total >= b.total ? a : b));
    return { plans, best };
  }
  return evaluate;
}
type Day = {
  days: Forecast[];
  outlook: Forecast;
  update: number;
  built: number;
  mask: number;
  phase: 'update' | 'plan' | 'review';
  result: number;
  loss: number;
  available: number;
  analysis: ReturnType<ReturnType<typeof strategies>>;
};
export const rules: Rules<Day> = {
  chime: 523,
  init(r) {
    const days =
      r.state?.days ??
      range([3, 4, 4, 4, 5, 5, 6, 6, 6, 7][r.level - 1]).map((d) => forecast(r.level, r.rng('outlook', d)));
    const built = r.state?.built ?? 0;
    const update = r.level >= 8 ? r.rng('observation').pick([-1, 1]) : 0;
    const outlook = revised(days[r.round], update);
    const analysis = strategies(days)(r.round, built, outlook);
    return {
      days,
      outlook,
      update,
      built,
      mask: 0,
      analysis,
      phase: update ? 'update' : 'plan',
      result: -1,
      loss: r.state?.loss ?? 0,
      available: r.state?.available ?? 0,
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.phase === 'update') {
      if (input === 'update') s.phase = 'plan';
      return;
    }
    const plan = s.analysis.plans.find((p) => p.mask === s.mask)!;
    if (s.phase === 'review') {
      if (input !== 'next') return;
      s.built = plan.carry;
      if (r.round + 1 < s.days.length) return r.next();
      const accuracy = Math.max(0, 1 - s.loss / Math.max(1, s.available));
      return r.finish('Forecast decisions · ' + Math.round(accuracy * 100) + '% efficiency', {
        score: Math.round(accuracy * 1000),
        accuracy,
        avgResponseMs: undefined,
        metrics: [
          { label: 'Expected points missed', value: s.loss.toFixed(1) },
          { label: 'Optimal plans', value: r.correct + '/' + s.days.length },
        ],
      });
    }
    const i = choice(input, 4);
    if (i >= 0) {
      const mask = s.mask ^ (1 << i);
      if (s.analysis.plans.some((p) => p.mask === mask)) s.mask = mask;
      return;
    }
    if (input !== 'commit') return;
    const loss = Math.max(0, s.analysis.best.total - plan.total);
    s.loss += loss;
    s.available += s.analysis.best.total - s.analysis.plans[0].total;
    r.judge(loss < 1e-8, 0);
    let draw = r.rng('weather').int(100);
    s.result = s.outlook.rows.findIndex((row) => (draw -= row.chance) < 0);
    s.phase = 'review';
  },
};
