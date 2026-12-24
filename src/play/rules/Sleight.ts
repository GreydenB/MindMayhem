import { ATTEMPT_ACCURACY_VERSION, type Rules, range, choice } from '../engine.js';
export const transferMs = { add: 1700, remove: 1650 };
type Act = {
  phase: 'add' | 'swap' | 'pick' | 'reveal' | 'ask' | 'remove';
  bag: number[];
  color: number;
  count: number;
  slots: number[];
  lift: number;
  swaps: number;
  ask: boolean;
  qColor: number;
  qty: number;
  removed: boolean;
  found: boolean;
  gap: number;
  checks: number;
  hits: number;
  cupPicks: number;
  cupHits: number;
  debt: number;
};
export const rules: Rules<Act> = {
  chime: 392,
  dailyRounds: 5,
  dailyIndex: r => r.state?.checks ?? 0,
  init(r) {
    const a = r.rng(),
      old = r.state,
      n = Math.min(5, 2 + Math.floor((r.level - 1) / 2)),
      bag = old?.bag ?? range(n).map(() => 0);
    while (bag.length < n) bag.push(0);
    const color = a.int(n),
      count = a.int(5) + 1;
    bag[color] += count;
    const gap = (old?.gap ?? 0) + 1,
      ask = gap >= 1 + Math.floor((r.level + (old?.checks ?? 0)) / 5);
    const qColor = a.chance(0.6) ? color : a.int(n);
    const qty = Math.max(1, Math.min(10, bag[qColor] + a.int(6) - 2));
    r.wait(transferMs.add);
    return {
      phase: 'add',
      bag,
      color,
      count,
      lift: -1,
      slots: old?.slots ?? [1, 0, 2],
      swaps: 1 + Math.floor((r.level - 1) / 3) + a.int(2)
        + Number(r.rng('extra-swap').chance(((r.level - 1) % 3) / 3)),
      ask,
      qColor,
      qty,
      removed: false,
      found: false,
      gap,
      checks: old?.checks ?? 0,
      hits: old?.hits ?? 0,
      cupPicks: old?.cupPicks ?? 0,
      cupHits: old?.cupHits ?? 0,
      debt: old?.debt ?? 0,
    };
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'reveal') {
      if (s.ask) {
        s.phase = 'ask';
        r.ready();
      } else r.next();
      return;
    }
    if (s.phase === 'remove') {
      if (s.checks === 5) {
        r.finish(s.hits + ' of 5 inventory checks correct.', {
          ...(r.rulesVersion < ATTEMPT_ACCURACY_VERSION && {
            accuracy: (s.hits + 0.2 * s.cupHits) / (5 + 0.2 * Math.max(1, s.cupPicks)),
            mistakes: (5 - s.hits) + (s.cupPicks - s.cupHits),
          }),
          metrics: [
            { label: 'Checks', value: s.hits + ' / 5' },
            { label: 'Cups found', value: s.cupHits + ' / ' + s.cupPicks },
          ],
        });
      } else r.next();
      return;
    }
    if (s.swaps === 0) {
      s.phase = 'pick';
      r.ready();
      return;
    }
    s.phase = 'swap';
    const i = 1 + r.rng('shuffle' + s.swaps).int(2);
    s.lift = s.slots[0] < s.slots[i] ? 0 : i;
    [s.slots[0], s.slots[i]] = [s.slots[i], s.slots[0]];
    s.swaps--;
    r.wait(690);
  },
  act(r, input) {
    const s = r.state;
    if (s.phase === 'pick' && choice(input, 3) >= 0) {
      s.found = +input === s.slots[0];
      s.cupPicks++;
      if (s.found) {
        s.cupHits++;
        const net = Math.max(0, 18 - s.debt);
        s.debt = Math.max(0, s.debt - 18);
        r.points += net;
      } else {
        const pay = Math.min(r.points, 12);
        r.points -= pay;
        s.debt += 12 - pay;
      }
      const message = s.found ? 'Found it · +18' : 'Wrong cup · −12';
      if (r.rulesVersion < ATTEMPT_ACCURACY_VERSION) r.flash(s.found, message);
      else r.judge(s.found, 0, message);
      s.phase = 'reveal';
      r.wait(970);
    } else if (s.phase === 'ask' && choice(input, 2) >= 0) {
      s.removed = s.bag[s.qColor] >= s.qty;
      const ok = (input === '0') === s.removed;
      const credit = ok ? Math.max(0, 185 - s.debt) : 0;
      if (ok) s.debt = Math.max(0, s.debt - 185);
      r.judge(ok, credit);
      s.hits += Number(ok);
      s.checks++;
      s.gap = 0;
      if (s.removed) s.bag[s.qColor] -= s.qty;
      s.phase = 'remove';
      r.wait(transferMs.remove);
    }
  },
};
