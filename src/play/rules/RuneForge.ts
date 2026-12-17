import { type Rules, range, choice } from '../engine.js';
export const properties = [
  ['Orb', 'Kite', 'Shield', 'Seal'],
  ['Gold', 'Jade', 'Rose', 'Ice'],
  ['Star', 'Moon', 'Eye', 'Bar'],
  ['One', 'Two', 'Three', 'Four'],
];
export const glyphs = [
  'M0 -9L3 -3 9 0 3 3 0 9 -3 3 -9 0 -3 -3Z',
  'M4 -8A9 9 0 1 0 4 8A10 10 0 0 1 4 -8',
  'M-10 0Q0 -14 10 0Q0 14 -10 0M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  'M-8 -3H8V3H-8Z',
];
export type Law = { a: number; b: number; x: number; y: number; op: number };
export function accept(rule: Law, design: string) {
  const { a, b, x, y, op } = rule,
    u = Number(design[a]) === x,
    v = Number(design[b]) === y;
  return [u, u || v, u && !v, u !== v][op];
}
type Forge = {
  rule: Law;
  design: string;
  history: { design: string; ok: boolean }[];
  solved: boolean;
  stamp: number;
};
export const rules: Rules<Forge> = {
  chime: 440,
  init(r) {
    const a = r.rng(),
      [p, q] = a.shuffle(range(4));
    r.streak = 0;
    return {
      design: '0000',
      rule: {
        a: p,
        b: q,
        x: a.int(4),
        y: a.int(4),
        op: r.round === 0 ? 0 : r.round === 1 ? 1 : r.level < 6 ? 2 : 3,
      },
      history: [],
      solved: false,
      stamp: 0,
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.solved) return;
    const n = choice(input, 16);
    if (n >= 0) {
      const d = s.design.split('');
      d[Math.floor(n / 4)] = String(n % 4);
      s.design = d.join('');
      return;
    }
    if (input !== 'forge') return;
    const design = s.design + s.stamp,
      ok = accept(s.rule, design);
    if (ok && s.history.some((h) => h.design === design)) {
      r.flash(false, 'Already accepted');
      return;
    }
    s.history.unshift({ design, ok });
    r.judge(ok, 0, ok ? 'Accepted' : 'Rejected');
    if (r.streak === 3) {
      r.points += Math.max(90, 370 - (s.history.length - 3) * 10 - s.history.filter((h) => !h.ok).length * 9);
      s.solved = true;
      r.wait(1650);
    } else if (ok) {
      // A new die impression is available if persistent errors nearly exhaust all legal designs.
      const capacity = [64, 112, 48, 96][s.rule.op];
      if (s.history.filter((h) => h.ok).length % (capacity - 2) === 0) s.stamp++;
    }
  },
  alarm(r) {
    if (r.round === 2) r.finish('Three laws discovered in ' + r.attempts + ' experiments.');
    else r.next();
  },
};
