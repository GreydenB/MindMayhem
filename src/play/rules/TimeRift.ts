import { type Rules, range, choice } from '../engine.js';
type Passage = { n: number; recent: number[]; older: number[]; answers: number[]; target: number; current: number };
export const rules: Rules<Passage> = {
  chime: 415,
  duration: 45000,
  rounds: 15,
  dailyRounds: 26,
  init(r) {
    const n = 2,
      deck = range(Math.min(14, 8 + r.level)),
      a = r.rng();
    const history = r.round ? [...r.state.older, ...r.state.recent, r.state.current] : [];
    const recent = history.slice(-n);
    const older = r.progressive ? history.slice(-6, -n) : [];
    const current = a.pick(deck.filter((i) => !recent.includes(i)));
    const pool = a.shuffle(deck.filter((i) => !recent.includes(i) && i !== current));
    // At higher daily tiers, include familiar distractors. The answer stays two-back.
    if (r.progressive && r.level > 6) {
      const familiar = new Set(older.slice(6 - r.level));
      pool.sort((x, y) => Number(familiar.has(y)) - Number(familiar.has(x)));
    }
    const answers = a.shuffle([...recent, ...pool].slice(0, 4));
    r.warmup = n;
    if (!r.untimed && recent.length < n) r.wait(1420 - r.level * 43);
    return { n, recent, older, answers, target: recent[0], current };
  },
  alarm: (r) => r.next(),
  act(r, input) {
    if (r.untimed && r.round < r.warmup && input === 'ready') return r.next();
    const s = r.state,
      i = choice(input, 4);
    if (i < 0 || s.recent.length < s.n) return;
    r.rapid(s.answers[i] === s.target, 52);
    r.next();
  },
};
