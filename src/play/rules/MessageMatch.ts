import { type Rules, range, choice } from '../engine.js';
type Road = [number, number, number];
type Rider = { node: number; mail: number[]; spent: number; bonus: number };
type Route = Rider & {
  edges: Road[];
  posts: number[];
  budget: number;
  priority: number;
  capacity: number;
  solved: boolean;
};
export function speedBonus(elapsed: number) {
  return Math.max(0, 20 - Math.floor(elapsed / 3000));
}

function ride({ node, mail, spent, bonus, posts, priority, capacity }: Route, edge: Road): Rider {
  const next = edge[0] === node ? edge[1] : edge[0],
    index = posts.indexOf(next),
    updated = mail.slice();
  if (index >= 0) {
    const id = index >> 1;
    if (index % 2 && mail[id] === 1) {
      updated[id] = 2;
      if (priority === id) bonus = 10 * mail.filter((x) => x !== 2).length;
    }
    if (!(index % 2) && mail[id] === 0 && mail.filter((x) => x === 1).length < capacity) updated[id] = 1;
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
          const move = ride(curr, e);
          if (minimumBonus && move.mail[s.priority] === 2 && move.bonus < minimumBonus) continue;
          const bucket = (buckets[move.spent] ??= []);
          bucket.push({ ...curr, ...move, path: [...curr.path, move.node] });
        }
    }
  }
}
export const rules: Rules<Route> = {
  chime: 330,
  dailyRounds: 4,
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
    // The square grid remains connected when the shortcuts disappear.
    if (r.level >= 8) edges.pop();
    if (r.level >= 9) edges.splice(2, 1);
    const s: Route = {
      posts,
      edges,
      priority: -1,
      budget: 0,
      node: 0,
      mail: range(n).map(() => 0),
      capacity: r.level <= 2 ? 3 : r.level <= 6 ? 2 : 1,
      spent: 0,
      bonus: 0,
      solved: false,
    };
    const optimum = shortest(s);
    const spare = r.level === 1 ? 5 : r.level >= 9 ? 0 : Math.max(1, 4 - Math.floor(r.level / 2));
    s.budget = optimum.spent + spare;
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
    const i = choice(input, 9),
      e = s.edges.find(([a, b]) => (a === s.node && b === i) || (b === s.node && a === i));
    if (!e || i < 0 || s.spent + e[2] > s.budget) return;
    const { mail } = s;
    Object.assign(s, ride(s, e));
    const energy = s.budget - s.spent;
    const post = s.posts.indexOf(i);
    if (s.mail.every((x) => x === 2)) {
      s.solved = true;
      // Harder routes need enough base points to reach the higher tier targets without rushing.
      const base = 220 + 18 * Math.max(0, r.level - 4);
      const speed = r.untimed ? 0 : speedBonus(r.elapsed);
      r.judge(
        true,
        base + 10 * energy + s.bonus + speed,
        'All delivered' + (speed ? ' · +' + speed + ' speed' : ''),
      );
      r.wait(1200);
    } else if (!s.edges.some(([a, b, cost]) => (a === i || b === i) && cost <= energy)) {
      s.solved = true;
      const partial = 35 * s.mail.filter((x) => x === 2).length;
      r.points += partial;
      r.judge(false, 0, 'Out of energy · +' + partial);
      r.wait(1600);
    } else if (post >= 0 && s.mail[post >> 1] !== mail[post >> 1]) {
      r.flash(true, post % 2 ? 'Delivered' : 'Collected');
    } else if (post >= 0 && post % 2 === 0 && s.mail[post >> 1] === 0) {
      r.flash(false, 'Satchel full · return later');
    }
  },
  alarm(r) {
    if (r.round === 3) r.finish(`${r.correct} of 4 maps fully delivered.`);
    else r.next();
  },
};
