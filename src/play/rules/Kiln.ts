import { choice, range, type Rules } from '../engine.js';

export const ceramics = [
  'Tea bowl',
  'Pitcher',
  'Vase',
  'Moon jar',
  'Carafe',
  'Urn',
  'Bud vase',
  'Tea cup',
  'Gourd',
  'Chalice',
  'Flask',
  'Crock',
];
export type Order = { kind: number; start: number; due: number; length: number; reward: number };
type Plan = { value: number; pick: number };

// The earliest available oven makes the next decision. Identical ovens are
// interchangeable. If no order starts now, wait until the next turn.
export function schedule(orders: Order[], end: number) {
  const memo = new Map<string, Plan>();
  function best(free: number[], used: number): Plan {
    const [t, ...other] = free;
    if (t > end) return { value: 0, pick: -1 };
    const key = free.join(',') + '/' + used;
    const saved = memo.get(key);
    if (saved) return saved;
    let plan = {
      value: best(
        free.map((time) => Math.max(t + 1, time)),
        used,
      ).value,
      pick: -1,
    };
    for (const [i, o] of orders.entries()) {
      if (used & (1 << i) || t < o.start || t + o.length - 1 > o.due) continue;
      const finish = t + o.length;
      const value =
        o.reward +
        best(
          [...other, finish].sort((a, b) => a - b),
          used | (1 << i),
        ).value;
      if (value >= plan.value) plan = { value, pick: i };
    }
    memo.set(key, plan);
    return plan;
  }
  return best;
}
export function ordersFor(level: number, round: number, rng: import('../engine.js').Random) {
  const end = 7 + Math.floor(level / 3) + round;
  const count = 5 + Math.floor(level / 2) + round;
  const capacity = level >= 7 ? 2 : 1;
  const kinds = rng.shuffle(range(ceramics.length));
  const orders = range(count).map((i) => {
    const length = 1 + rng.int(3 + Math.floor(level / 3));
    const start = i <= capacity ? 1 : 1 + rng.int(end - length + 1);
    const slack = level < 4 ? 4 : level < 5 ? 3 : capacity === 2 && i < 3 ? 1 : 2;
    const due = Math.min(end, start + length - 1 + rng.int(slack));
    const reward = 5 * (3 + 2 * length + rng.int(8));
    return { kind: kinds[i], length, start, due, reward };
  });
  // A short, valuable commission creates a reason to look beyond the first shelf.
  const start = 2 + rng.int(3);
  orders[count - 1] = {
    kind: kinds[count - 1],
    length: 2,
    start,
    due: start + 1,
    reward: 70 + rng.int(5) * 5,
  };
  return { orders: orders.sort((a, b) => a.start - b.start || a.due - b.due), end, capacity };
}
type Shift = {
  orders: Order[];
  end: number;
  ovens: { free: number; item: number }[];
  used: number;
  target: number;
  earned: number;
  tip: string;
  last: number;
  total: number;
  possible: number;
  review: boolean;
};
const planners = new WeakMap<Shift, ReturnType<typeof schedule>>();
export const rules: Rules<Shift> = {
  chime: 440,
  init(r) {
    const { orders, end, capacity } = ordersFor(r.level, r.round, r.rng());
    const best = schedule(orders, end);
    const ovens = range(capacity).map(() => ({ free: 1, item: -1 }));
    const shift = {
      orders,
      end,
      ovens,
      target: best(
        ovens.map((o) => o.free),
        0,
      ).value,
      used: 0,
      earned: 0,
      tip: '',
      last: -1,
      review: false,
      total: r.state?.total ?? 0,
      possible: r.state?.possible ?? 0,
    };
    planners.set(shift, best);
    return shift;
  },
  act(r, input) {
    const s = r.state;
    if (s.review) {
      if (input !== 'next') return;
      if (r.round < 2) return r.next();
      const accuracy = s.total / s.possible;
      return r.finish(s.total + ' of ' + s.possible + ' coins earned.', {
        score: Math.round(1000 * accuracy),
        accuracy,
        avgResponseMs: undefined,
        metrics: [
          { label: 'Best possible', value: String(s.possible) },
          { label: 'Earned', value: String(s.total) },
        ],
      });
    }
    const idx = choice(input, s.orders.length);
    if (idx < 0 && input !== 'wait') return;
    const order = s.orders[idx];
    const free = () => s.ovens.map((o) => o.free).sort((a, b) => a - b);
    const turn = free()[0];
    if (order && (s.used & (1 << idx) || turn < order.start || turn + order.length - 1 > order.due)) return;
    const best = planners.get(s)!;
    const freeBefore = free(),
      usedBefore = s.used;
    const before = best(freeBefore, usedBefore);
    if (order) {
      const oven = s.ovens.find((o) => o.free === turn)!;
      oven.free += order.length;
      oven.item = idx;
      s.last = idx;
      s.used |= 1 << idx;
      s.earned += order.reward;
    } else {
      for (const oven of s.ovens) if (oven.free === turn) oven.free++;
    }
    const after = best(free(), s.used);
    const loss = before.value - after.value - (order?.reward ?? 0);
    if (loss && !s.tip) {
      let at = turn;
      let advice = before;
      while (advice.pick < 0 && at < s.end) {
        at++;
        advice = best(
          freeBefore.map((time) => Math.max(at, time)),
          usedBefore,
        );
      }
      const better = s.orders[advice.pick];
      s.tip =
        'Turn ' +
        turn +
        ' · ' +
        (at > turn ? 'Saving space for the ' : 'Starting the ') +
        ceramics[better.kind].toLowerCase() +
        ' on turn ' +
        at +
        ' would have kept ' +
        loss +
        ' more coins within reach.';
    }
    r.judge(!loss, 0);
    if (!after.value) {
      s.review = true;
      s.total += s.earned;
      s.possible += s.target;
    }
  },
};
