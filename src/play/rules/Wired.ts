import { type Rules, range } from '../engine.js';
type Panel = { posts: number[][]; links: string[]; known: string[]; mode: number; pulse: boolean };
export function check(s: Panel) {
  const live = new Set([0]),
    ends = s.links.map((e) => e.split('').map(Number));
  for (let i = 0; i < s.posts.length; i++)
    for (const [a, b] of ends) {
      if (live.has(a)) live.add(b);
      if (live.has(b)) live.add(a);
    }
  if (!live.has(1)) return 'Connect the receiver';
  if (ends.some(([a]) => !live.has(a))) return 'Loose wires';
  if (s.mode === 1 && !live.has(2)) return 'Include the relay';
  if (s.mode === 2 && live.has(2)) return 'Avoid the red post';
  if (s.mode === 3 && live.size < 5) return 'Use at least five posts';
  if (s.known.includes(s.links.slice().sort().join())) return 'Already built';
  return '';
}
export const rules: Rules<Panel> = {
  chime: 740,
  duration: 45000,
  rounds: 5,
  init(r) {
    const a = r.rng(),
      k = r.level + r.round,
      n = Math.min(9, 4 + a.int(2) + Math.floor((k - 1) / 2));
    const cells = a.shuffle(range(9)).slice(0, n);
    const posts = cells.map((i) => [
      57 + (i % 3) * 112 + a.int(38),
      53 + Math.floor(i / 3) * 109 + a.int(39),
    ]);
    const modes = [0, 1, ...(n >= 5 ? [2] : []), ...(n >= 7 ? [3] : [])].filter((m) => m !== r.state?.mode);
    return { posts, links: [], known: [], mode: k === 1 ? 0 : a.pick(modes), pulse: false };
  },
  act(r, input) {
    const s = r.state;
    if (s.pulse) return;
    if (input === 'undo') {
      s.links.pop();
      return;
    }
    if (input === 'reset') {
      s.links = [];
      return;
    }
    if (input === 'submit') {
      const error = check(s);
      r.judge(!error, 102, error || 'Current flowing');
      if (!error) {
        s.known.push(s.links.slice().sort().join());
        s.pulse = true;
        r.wait(475);
      }
      return;
    }
    if (!/^\d\d$/.test(input)) return;
    const [a, b] = input.split('').sort();
    if (a === b || !s.posts[+b]) return;
    if (!s.links.includes(a + b)) s.links.push(a + b);
  },
  alarm(r) {
    if (r.state.known.length === 3) r.next();
    else {
      r.ready();
      r.state.links = [];
      r.state.pulse = false;
    }
  },
};
