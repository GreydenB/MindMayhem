import { type Rules, range, choice } from '../engine.js';
type Channel = {
  seq: number[];
  slots: number[];
  missing: number[];
  tray: number[];
  pick: number;
  hint: string;
  shown: boolean;
  flow: boolean;
  errors: number;
};
export const rules: Rules<Channel> = {
  chime: 523,
  decisions: 5,
  dailyRounds: 5,
  init(r) {
    const e = r.round + (r.rulesVersion < 8 ? 1 + Math.floor((r.level - 1) * 0.75) : r.level),
      kind = r.rulesVersion < 11 ? (e < 6 ? e : [6, 5, 4, 6, 3, 5][(e - 6) % 6])
        : [
            [1, 2, 1, 2, 1], [2, 1, 2, 1, 2], [1, 2, 3, 1, 3], [2, 3, 4, 3, 4],
            [3, 4, 5, 4, 5], [4, 5, 3, 5, 4], [4, 5, 6, 3, 6], [5, 6, 4, 6, 5],
            [6, 5, 4, 6, 3], [6, 4, 6, 5, 6],
          ][r.level - 1][r.round],
      n = e <= 2 ? 6 : e <= 5 ? 7 : 8;
    const a = r.rng(),
      x = 2 + a.int(8),
      step = 3 + a.int(5),
      alt = 8 + a.int(4);
    let seq = range(n).map((i) => x + i * step);
    if (kind === 2) seq.reverse();
    if (kind === 3) seq = range(n).map((i) => x + Math.floor(i / 2) * (step + alt) + (i % 2) * step);
    if (kind === 4) seq = range(n).map((i) => x + ((i * (i + 1)) / 2) * (step - 1));
    if (kind === 5) {
      seq[1] = x + 1 + a.int(4);
      for (let i = 2; i < n; i++) seq[i] = seq[i - 1] + seq[i - 2];
    }
    if (kind === 6)
      seq = range(n).map((i) => (i % 2 ? 60 + x - Math.floor(i / 2) * alt : x + (i / 2) * step));
    const hint = [
      '',
      'Add a fixed amount',
      'Subtract a fixed amount',
      'Alternate two increases',
      'The step grows by a fixed amount',
      'Add the previous two values',
      'Odd gates rise, even gates fall',
    ][kind];
    const count = e <= 2 ? 2 : e <= 5 ? 3 : 4;
    const missing = a
      .shuffle(range(n - 2 - (kind === 6 ? 2 : kind === 3 ? 1 : 0)))
      .slice(0, count)
      .map((i) => i + (kind === 6 ? 4 : kind === 3 ? 3 : 2));
    // At the top end the pattern families rotate. Add a near miss to
    // one more channel per tier so the same family still gets harder.
    const extra = r.rulesVersion >= 8 && r.level + r.round >= 11 ? 1 : 0;
    const fake = a
      .shuffle([...new Set(seq.flatMap((v) => [v + 1, v + 2, v - 1]))].filter((v) => !seq.includes(v)))
      .slice(0, Math.min(5, e + 1) + extra);
    return {
      seq,
      hint,
      missing,
      slots: seq.map(() => -1),
      pick: -1,
      tray: a.shuffle([...missing.map((i) => seq[i]), ...fake]),
      shown: false,
      flow: false,
      errors: 0,
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.flow) return;
    if (input === 'hint') {
      s.shown = true;
      return;
    }
    if (input === 'test') {
      if (s.missing.some((i) => s.slots[i] < 0)) return;
      const ok = s.missing.every((i) => s.tray[s.slots[i]] === s.seq[i]);
      if (!ok) {
        s.errors++;
        r.judge(false, 0, s.errors >= 4 ? '4 misses · next channel' : 'Pattern interrupted');
        if (s.errors >= 4) {
          const right = s.missing.filter((i) => s.tray[s.slots[i]] === s.seq[i]).length;
          if (right > 0) {
            r.points += Math.max(0, Math.round((right / s.missing.length) * 90 - 15 * s.errors));
          }
          s.flow = true;
          r.wait(1100);
        }
        return;
      }
      r.judge(
        true,
        Math.max(55, 210 + 20 * r.round - 35 * Number(s.shown) - 25 * s.errors),
        'Water restored',
      );
      s.flow = true;
      r.wait(1350);
      return;
    }
    if (input.startsWith('v')) {
      s.pick = choice(input.slice(1), s.tray.length);
      return;
    }
    const i = choice(input, s.seq.length);
    if (!s.missing.includes(i)) return;
    const old = s.slots.indexOf(s.pick);
    if (old >= 0) s.slots[old] = -1;
    s.slots[i] = s.pick;
    s.pick = -1;
  },
  alarm(r) {
    if (r.round === 4) r.finish('All five aqueducts are flowing.');
    else r.next();
  },
};
