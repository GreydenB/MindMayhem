import { ATTEMPT_ACCURACY_VERSION, type Rules, range, choice } from '../engine.js';
export const meals = ['Pizza', 'Taco', 'Soup', 'Cake', 'Burger', 'Sushi'];
export function orders(ids: number[]): number[][] {
  return ids.length
    ? ids.flatMap((i) => orders(ids.filter((j) => i !== j)).map((rest) => [i, ...rest]))
    : [[]];
}
type Clue = { a: number; b: number; k: number };
export function fits(o: number[], { a, b, k }: Clue) {
  const x = o.indexOf(a),
    y = o.indexOf(b);
  return k === 0 ? x !== b : k === 1 ? x + 1 === y : k === 2 ? x < y : Math.abs(x - y) === 1;
}
export function clueLines(clues: Clue[]) {
  const skips = new Map<number, number[]>();
  for (const { a, b, k } of clues) {
    if (k !== 0) continue;
    if (!skips.has(a)) skips.set(a, []);
    skips.get(a)!.push(b + 1);
  }
  const lines: string[] = [];
  for (const { a, b, k } of clues) {
    if (k === 0) {
      const seats = skips.get(a);
      if (!seats) continue;
      skips.delete(a);
      const skip = seats.length === 1 ? ' skips seat ' : ' skips seats ';
      lines.push(meals[a] + skip + seats.sort((x, y) => x - y).join(', '));
    } else {
      lines.push(meals[a] + ['', ' just left of ', ' left of ', ' next to '][k] + meals[b]);
    }
  }
  return lines;
}
type Table = {
  clues: Clue[];
  tray: number[];
  plates: number[];
  selected: number;
  conflict: boolean;
  advanced: boolean;
  served: boolean;
  rejected?: string;
  triedImpossible?: boolean;
  lastMiss?: 'serve' | 'none';
  errors: number;
  maxMisses: number;
};

export function canServe(s: Table) {
  return !s.served && !s.plates.includes(-1) && s.plates.join() !== s.rejected;
}

function place(s: Table, meal: number, target: number | 'kitchen') {
  const source = s.plates.indexOf(meal);
  if (target === 'kitchen') {
    if (source >= 0) s.plates[source] = -1;
  } else {
    if (source >= 0) s.plates[source] = s.plates[target];
    s.plates[target] = meal;
  }
  s.selected = -1;
  s.lastMiss = undefined;
}

export const rules: Rules<Table> = {
  chime: 784,
  decisions: 5,
  dailyRounds: 5,
  init(r) {
    const n = Math.min(6, 3 + Math.floor((r.round + r.level) / 2)),
      a = r.rng(),
      tray = a.shuffle(range(6)).slice(0, n),
      target = a.shuffle(tray);
    const advanced = r.level >= 4,
      conflict = advanced && a.chance(Math.min(0.28, 0.08 + 0.04 * (r.level - 4)));
    const pool: Clue[] = [];
    target.forEach((x, i) =>
      target.forEach((y, j) => {
        if (i !== j) pool.push({ a: x, b: j, k: 0 });
        if (i < j) pool.push({ a: x, b: y, k: 2 });
        if (j === i + 1) pool.push({ a: x, b: y, k: 1 }, { a: x, b: y, k: 3 });
      }),
    );
    const arrangements = orders(tray);
    let possible = arrangements;
    const clues: Clue[] = [];
    // Rely less on explicit neighboring pairs once all six seats are in use.
    const indirect = Math.max(0, r.level - 6);
    const candidates = a.shuffle(pool);
    if (indirect) {
      const direct = candidates.filter((c) => c.k === 1).slice(0, indirect);
      candidates.sort((a, b) => Number(direct.includes(a)) - Number(direct.includes(b)));
    }
    for (const c of candidates) {
      const kept = possible.filter((o) => fits(o, c));
      if (kept.length < possible.length) {
        clues.push(c);
        possible = kept;
      }
      if (possible.length === 1) break;
    }
    if (conflict) {
      const i = a.int(n);
      clues.push({ a: target[i], b: i, k: 0 });
    }
    for (const c of [...clues]) {
      const other = clues.filter((k) => k !== c);
      if (arrangements.filter((o) => other.every((k) => fits(o, k))).length === Number(!conflict))
        clues.splice(clues.indexOf(c), 1);
    }
    return {
      clues: a.shuffle(clues),
      tray,
      plates: tray.map(() => -1),
      selected: -1,
      conflict,
      advanced,
      served: false,
      errors: 0,
      maxMisses: r.untimed ? (r.allowance ?? 0) + 1 : 5 - indirect,
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.served) return;
    if (input === 'cancel') {
      s.selected = -1;
      return;
    }
    // Record each drag as a single move for saved and replayed games.
    if (input.startsWith('drop:')) {
      const [, id, to, extra] = input.split(':');
      const meal = choice(id, meals.length);
      const target = to === 'kitchen' ? to : choice(to, s.plates.length);
      if (extra === undefined && s.tray.includes(meal) && target !== -1) place(s, meal, target);
      return;
    }
    if (input.startsWith('m')) {
      const i = choice(input.slice(1), meals.length);
      if (s.tray.includes(i)) s.selected = s.selected === i ? -1 : i;
      return;
    }
    const i = choice(input, s.tray.length);
    if (i >= 0) {
      if (s.selected < 0) s.selected = s.plates[i];
      else place(s, s.selected, s.plates[i] === s.selected ? 'kitchen' : i);
      return;
    }
    if (input !== 'serve' && !(input === 'none' && s.advanced)) return;
    const current = r.rulesVersion >= ATTEMPT_ACCURACY_VERSION;
    // A second tap on an unchanged answer cannot spend another attempt.
    if (current && (input === 'serve' ? !canServe(s) : s.triedImpossible)) return;
    s.selected = -1;
    const ok =
      input === 'none' ? s.conflict : !s.plates.includes(-1) && s.clues.every((c) => fits(s.plates, c));
    if (!ok) {
      s.lastMiss = input;
      if (input === 'serve') s.rejected = s.plates.join();
      else s.triedImpossible = true;
      s.errors++;
      const hint = input === 'none' ? 'A solution exists' : 'Check the clues';
      r.judge(false, 0, s.errors >= s.maxMisses ? 'No tries left' : hint);
      if (s.errors >= s.maxMisses) {
        s.served = true;
        r.wait(current ? 1500 : 950);
      }
      return;
    }
    const targetMs = 15000 + s.tray.length * 4500;
    const timeBonus = r.untimed ? 0 : Math.min(90, Math.max(0, Math.round((targetMs - r.elapsed) / 260)));
    const pts = Math.max(60, (r.untimed ? 220 : 175) + r.round * 20 + timeBonus - s.errors * 35);
    r.judge(true, pts, '+' + pts + ' points' + (timeBonus ? ' (' + timeBonus + ' speed)' : ''));
    s.served = true;
    r.wait(current ? 1500 : 900);
  },
  alarm(r) {
    if (r.round === 4) r.finish(r.correct + ' of 5 tables cleared in ' + r.attempts + ' guesses.');
    else r.next();
  },
};
