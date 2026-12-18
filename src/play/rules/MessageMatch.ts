import { type Rules, range, choice } from '../engine.js';
type Road = [number, number, number];
type Rider = { node: number; mail: number[]; spent: number; bonus: number };
type Route = Rider & {
  edges: Road[];
  posts: number[];
  budget: number;
  priority: number;
  history: Rider[];
  solved: boolean;
  misses: number;
};
function ride({ node, mail, spent, bonus }: Rider, posts: number[], priority: number, edge: Road): Rider {
  const next = edge[0] === node ? edge[1] : edge[0],
    index = posts.indexOf(next),
    updated = mail.slice();
  if (index >= 0) {
    const id = index >> 1;
    if (index % 2 && mail[id] === 1) {
      updated[id] = 2;
      if (priority === id) bonus = 10 * mail.filter((x) => x !== 2).length;
    }
    if (!(index % 2) && mail[id] === 0 && mail.filter((x) => x === 1).length < 4) updated[id] = 1;
  }
  return { node: next, mail: updated, spent: spent + edge[2], bonus };
}
export function shortest(s: Route, minimumBonus = 0) {
  const route = search(s, minimumBonus);
  if (!route) throw Error('Unreachable route');
  return route;
}
function search(s: Route, minimumBonus: number) {
  // Integer road weights let each total cost use a separate Dijkstra queue.
  const buckets: Array<(Route & { path: number[] })[]> = [];
  buckets[s.spent] = [{ ...s, path: [] }];
  const seen = new Set<string>();
  for (const queue of buckets) {
    if (!queue) continue;
    for (const curr of queue) {
      const key = curr.node + '|' + curr.mail.join('');
      if (seen.has(key)) continue;
      seen.add(key);
      if (curr.mail.every((x) => x === 2)) return curr;
      for (const e of s.edges)
        if (curr.node === e[0] || curr.node === e[1]) {
          const move = ride(curr, s.posts, s.priority, e);
          if (minimumBonus && move.mail[s.priority] === 2 && move.bonus < minimumBonus) continue;
          const bucket = (buckets[move.spent] ??= []);
          bucket.push({ ...curr, ...move, path: [...curr.path, move.node] });
        }
    }
  }
}
export const rules: Rules<Route> = {
  chime: 330,
  init(r) {
    const a = r.rng(),
      n = Math.min(4, 2 + r.round + Math.floor(r.level / 5)),
      posts = a.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 2 * n);
    const edges: Road[] = [
      [0, 1, 1],
      [1, 4, 1],
      [0, 4, 3],
      [0, 3, 2],
    ];
    for (const [i, j] of [
      [1, 2],
      [2, 5],
      [3, 4],
      [3, 6],
      [4, 5],
      [4, 7],
      [5, 8],
      [6, 7],
      [7, 8],
      a.int(2) ? [4, 8] : [5, 7],
    ])
      edges.push([i, j, 1 + a.int(3)]);
    const s: Route = {
      posts,
      edges,
      priority: -1,
      budget: 0,
      node: 0,
      mail: range(n).map(() => 0),
      history: [],
      spent: 0,
      bonus: 0,
      solved: false,
      misses: 0,
    };
    r.wait(60000);
    const optimum = shortest(s);
    s.budget = optimum.spent + Math.max(1, 4 - Math.floor(r.level / 2));
    // Offer the star only when a feasible alternative delivers sooner at extra cost.
    if (a.chance(0.34)) {
      for (const id of a.shuffle(range(n))) {
        const candidate = { ...s, priority: id };
        const early = search(candidate, 10 * n);
        if (!early || early.spent <= optimum.spent || early.spent > optimum.spent + 4) continue;
        s.priority = id;
        s.budget = Math.max(s.budget, early.spent);
        break;
      }
    }
    return s;
  },
  act(r, input) {
    const s = r.state;
    if (s.solved) return;
    if (input === 'undo' || input === 'reset') {
      const old = input === 'undo' ? s.history.pop() : s.history.splice(0)[0];
      if (old) Object.assign(s, old);
      return;
    }
    const i = choice(input, 9),
      e = s.edges.find(([a, b]) => (a === s.node && b === i) || (b === s.node && a === i));
    if (!e || i < 0) return;
    if (s.spent + e[2] > s.budget) {
      s.misses++;
      r.judge(false, 0, s.misses >= 6 ? 'Out of energy · next map' : 'Low energy · undo a ride');
      if (s.misses >= 6) {
        const delivered = s.mail.filter((x) => x === 2).length;
        if (delivered > 0) r.points += 35 * delivered;
        s.solved = true;
        r.wait(920);
      }
      return;
    }
    const { node, spent, mail, bonus } = s;
    s.history.push({ node, spent, mail, bonus });
    Object.assign(s, ride(s, s.posts, s.priority, e));
    if (s.mail.every((x) => x === 2)) {
      s.solved = true;
      r.judge(true, 220 + 10 * (s.budget - s.spent) + s.bonus, 'All delivered');
      r.wait(920);
    } else if (s.mail.some((v, k) => v !== mail[k]))
      r.flash(
        true,
        s.mail.includes(1) && s.mail.filter((x) => x === 1).length > mail.filter((x) => x === 1).length
          ? 'Collected'
          : 'Delivered',
      );
  },
  alarm(r) {
    const s = r.state;
    if (!s.solved) {
      const delivered = s.mail.filter((x) => x === 2).length;
      if (delivered > 0) r.points += 35 * delivered;
      s.solved = true;
      r.judge(false, 0, 'Time up · next map');
      r.wait(920);
      return;
    }
    if (r.round === 3) r.finish('All four kingdoms received their mail.');
    else r.next();
  },
};
