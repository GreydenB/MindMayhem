import { range, type Random } from '../engine.js';
import { laws, features, type Comparison, type Relation, type RuneData } from './runeLaws.js';

export const shapes = ['Orb', 'Diamond', 'Shield', 'Square'];
export const colors = ['Amber', 'Jade', 'Ruby', 'Blue', 'Violet'];
export const symbols = ['Star', 'Moon', 'Bolt', 'Leaf', 'Flame'];
const sizes = [shapes.length, colors.length, symbols.length];

// A pair can express 8 face relationships and 5 numeric relationships.
// 1 and 2 belong in a separate bucket as they are both adjacent and doubles.
const numberPools: [number, number][][] = Array.from({ length: 5 }, () => []);
for (let a = 1; a <= 9; a++) {
  for (let b = 1; b <= 9; b++) {
    const consecutive = Math.abs(a - b) === 1;
    const twice = a === 2 * b || b === 2 * a;
    numberPools[a === b ? 4 : Number(consecutive) + 2 * Number(twice)].push([a, b]);
  }
}
// Also disprove tempting shortcuts that are not themselves playable laws.
const shortcuts: Record<number, ((r: Relation) => boolean)[]> = {
  58: [(r) => (r.shape && r.color) || (r.symbol && r.number)],
  59: [(r) => r.adjacent, (r) => r.shape && !r.number, (r) => r.shape && r.double],
  60: [
    (r) => r.symbol && r.double,
    (r) => !r.color && r.double,
    (r) => !r.color && r.symbol && !r.number,
    (r) => !r.color && r.symbol && r.adjacent,
  ],
};
const cases = range(40).map((index) => {
  const kind = index >> 3;
  const relation: Relation = {
    shape: !!(index & 1),
    color: !!(index & 2),
    symbol: !!(index & 4),
    number: kind === 4,
    adjacent: !!(kind & 1),
    double: !!(kind & 2),
  };
  return {
    relation,
    index,
    numbers: numberPools[kind],
    mask: (index & 7) + (relation.number ? 8 : 0),
    votes: laws.map((l) => l.test(relation)),
  };
});
type Pattern = (typeof cases)[number];
export type Experiment = Comparison & { compatible: boolean; example: boolean };
export type Lab = {
  rule: number;
  history: Experiment[];
  possible: number[];
  seen: Set<string>;
  counts: number[];
  balance: number;
  examples: number;
};
function distance(a: Pattern, b: Pattern) {
  return features.filter(
    (f) => a.relation[f] !== b.relation[f] || (f === 'number' && a.numbers !== b.numbers),
  ).length;
}
const differences = cases.map((a) => cases.map((b) => distance(a, b)));

function selectPattern(lab: Lab, random: Random, sample: boolean) {
  const { rule, possible, history, counts } = lab;
  const turn = history.length;
  const tier = laws[rule - 1].tier;
  const outcome = (p: Pattern) => p.votes[rule - 1];
  const peers = possible.filter((id) => laws[id - 1].tier === tier);
  const rivals = sample && peers.length ? peers : possible;
  const refutes = (p: Pattern, id: number) => outcome(p) !== p.votes[id - 1];
  const observed = cases.filter((p) => counts[p.index] > 0);
  const untested = (shortcuts[rule] ?? []).filter((fn) =>
    observed.every((q) => fn(q.relation) === outcome(q)),
  );

  // Start with opposite outcomes that also fit a plausible alternate law.
  // Then seek witnesses against every surviving law in this tier.
  let pool = cases;
  if (turn < 2) {
    const target = turn ? !history[0].compatible : random.chance(0.5);
    pool = cases.filter(
      (p) =>
        outcome(p) === target &&
        peers.some(
          (id) => !refutes(p, id) && (turn || cases.some((q) => outcome(q) !== target && !refutes(q, id))),
        ),
    );
  } else if (sample && peers.length && turn !== 3) {
    pool = cases.filter((p) => peers.some((id) => refutes(p, id)));
  }

  // Limit runs and drift independently of the unscored opening comparisons.
  // Vary the preferred outcome, so alternation is never the answer key.
  const balance = sample ? history.reduce((n, h) => n + (h.compatible ? 1 : -1), 0) : lab.balance;
  const run =
    turn - (sample ? 0 : lab.examples) >= 3 &&
    history.slice(-3).every((h) => h.compatible === history[turn - 1].compatible);
  const wanted =
    sample && balance
      ? balance < 0
      : run
        ? !history[turn - 1].compatible
        : Math.abs(balance) >= 2
          ? balance < 0
          : random.chance(0.5 - balance * 0.12);
  if (!sample || turn >= 3) {
    const preferred = pool.filter((p) => outcome(p) === wanted);
    if (preferred.length && (!sample || !peers.length || Math.abs(balance) >= 1)) pool = preferred;
  }
  // Identical stones are crucial for some distinctions (e.g. exactly three
  // vs at least three). Otherwise favour two visually distinct stones.
  const distinct = pool.filter((p) => p.mask !== 15 || untested.some((fn) => fn(p.relation) !== outcome(p)));
  if (
    distinct.length &&
    !rivals.some((id) => pool.some((p) => refutes(p, id)) && !distinct.some((p) => refutes(p, id)))
  )
    pool = distinct;

  const score = (p: Pattern) => {
    const same = observed.filter((q) => outcome(q) === outcome(p));
    const opposite = observed.filter((q) => outcome(q) !== outcome(p));
    const witnesses = rivals.filter((id) => refutes(p, id)).length;
    // First preserve ambiguity, then eliminate the most alternatives. Prefer
    // minimal counterexamples, and vary even features that do not affect truth.
    let value = (turn < 2 ? -1 : 1) * witnesses * 30;
    if (turn >= 2) value += untested.filter((fn) => fn(p.relation) !== outcome(p)).length * 28;
    if (p.relation.double && p.relation.adjacent) value -= 4;
    if (turn === 1 && differences[p.index][observed[0].index] >= 2) value += 20;
    if (turn >= 2 && opposite.some((q) => differences[p.index][q.index] === 1)) value += 6;
    if (turn >= 2 && !counts[p.index]) value += 3;
    for (const f of features) {
      if (same.length && same.every((q) => q.relation[f] !== p.relation[f])) value += 4;
    }
    const uses = same.filter((q) => q.mask === p.mask).reduce((n, q) => n + counts[q.index], 0);
    return value - Math.min(uses, 6) * 3 - counts[p.index] * 0.35 + random.int(500) / 100;
  };
  let best = pool[0],
    high = -Infinity;
  for (const candidate of pool) {
    const rank = score(candidate);
    if (rank > high) {
      best = candidate;
      high = rank;
    }
  }
  return best;
}

function key({ left, right }: Comparison) {
  return [left, right]
    .map((r) => features.map((f) => r[f]).join(''))
    .sort()
    .join('/');
}

// For a near miss, keep the reference stone and every unchanged property
// exact where possible. Otherwise draw independent values for both stones.
function makePair(p: Pattern, random: Random, anchor?: Comparison): Comparison {
  const left = {} as RuneData,
    right = {} as RuneData;
  for (let i = 0; i < 3; i++) {
    const f = features[i],
      size = sizes[i];
    left[f] = anchor?.left[f] ?? random.int(size);
    right[f] = p.relation[f]
      ? left[f]
      : anchor && anchor.right[f] !== left[f]
        ? anchor.right[f]
        : (left[f] + 1 + random.int(size - 1)) % size;
  }
  const anchored = anchor && p.numbers.filter(([a]) => a === anchor.left.number);
  const keep = anchored?.find(([, b]) => b === anchor?.right.number);
  [left.number, right.number] = keep ?? random.pick(anchored?.length ? anchored : p.numbers);
  return { left, right };
}

export function nextComparison(lab: Lab, random: Random, sample = false) {
  const p = selectPattern(lab, random, sample);
  const compatible = p.votes[lab.rule - 1];
  const anchor = lab.history
    .slice(-6)
    .reverse()
    .find(
      (h) =>
        h.compatible !== compatible &&
        features.filter(
          (f) =>
            (h.left[f] === h.right[f]) !== p.relation[f] ||
            (f === 'number' && !p.numbers.some(([a, b]) => a === h.left.number && b === h.right.number)),
        ).length === 1,
    );
  let pair = makePair(
    p,
    random,
    lab.history.length >= 2 && (sample || random.chance(0.35)) ? anchor : undefined,
  );
  for (let attempt = 0; lab.seen.has(key(pair)) && attempt < 64; attempt++) pair = makePair(p, random);
  return { ...pair, compatible, example: sample, pattern: p.index };
}

export function record(lab: Lab, comparison: ReturnType<typeof nextComparison>) {
  const { pattern, ...entry } = comparison;
  lab.seen.add(key(entry));
  lab.history.push(entry);
  lab.counts[pattern]++;
  lab.possible = lab.possible.filter((id) => cases[pattern].votes[id - 1] === entry.compatible);
  if (entry.example) lab.examples++;
  else lab.balance += entry.compatible ? 1 : -1;
}

export function makeLab(rule: number, random: Random): Lab {
  const tier = laws[rule - 1].tier;
  const lab: Lab = {
    rule,
    history: [],
    possible: laws.filter((l) => l.id !== rule).map((l) => l.id),
    seen: new Set(),
    counts: range(cases.length).map(() => 0),
    balance: 0,
    examples: 0,
  };
  // No guessing required: the opening log uniquely identifies the law
  // among its peers. A player can still test theories from other tiers.
  while (lab.examples < 4 || lab.possible.some((id) => laws[id - 1].tier === tier))
    record(lab, nextComparison(lab, random, true));
  return lab;
}
