import { type Rules, range, choice } from '../engine.js';
type Passage = { n: number; recent: number[]; answers: number[]; target: number; current: number };
export const rules: Rules<Passage> = {
  chime: 415,
  duration: 45000,
  rounds: 20,
  init(r) {
    const n = r.level < 5 ? 2 : 3,
      deck = range(Math.min(14, 8 + r.level)),
      a = r.rng();
    const recent = r.round ? [...r.state.recent, r.state.current].slice(-n) : [];
    const current = a.pick(deck.filter((i) => !recent.includes(i)));
    const pool = a.shuffle(deck.filter((i) => !recent.includes(i) && i !== current));
    const answers = a.shuffle([...recent, ...pool].slice(0, 4));
    r.warmup = n;
    if (!r.untimed && recent.length < n) r.wait(1420 - r.level * 43);
    return { n, recent, answers, target: recent[0], current };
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
