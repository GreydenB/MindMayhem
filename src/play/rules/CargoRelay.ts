import { type Rules, type Run, range, choice } from '../engine.js';
type Bot = { x: number; y: number; vx: number; vy: number };
type Depot = {
  bots: Bot[];
  carry: number[];
  pick: number[];
  pairs: number[][];
  phase: 'show' | 'move' | 'check' | 'reveal';
  identified: number;
  possible: number;
  transfer: number;
  stop: number;
  next: number;
};
const dist = (a: Bot, b: Bot) => Math.hypot(a.x - b.x, a.y - b.y);
function move(bots: Bot[], speed: number) {
  for (const b of bots) {
    b.x += b.vx * speed;
    b.y += b.vy * speed;
  }
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < bots.length; i++) {
      const a = bots[i];
      for (let j = i + 1; j < bots.length; j++) {
        const b = bots[j],
          d = dist(a, b);
        if (d >= 61) continue;
        const x = (b.x - a.x) / d,
          y = (b.y - a.y) / d,
          shift = (61 - d) / 2,
          impulse = Math.max(0, (a.vx - b.vx) * x + (a.vy - b.vy) * y);
        a.x -= x * shift;
        a.y -= y * shift;
        b.x += x * shift;
        b.y += y * shift;
        a.vx -= impulse * x;
        a.vy -= impulse * y;
        b.vx += impulse * x;
        b.vy += impulse * y;
      }
      if (a.x < 30 || a.x > 370) {
        a.vx *= -1;
        a.x = Math.max(30, Math.min(370, a.x));
      }
      if (a.y < 35 || a.y > 370) {
        a.vy *= -1;
        a.y = Math.max(35, Math.min(370, a.y));
      }
    }
  }
}
function dispatch(r: Run<Depot>) {
  const s = r.state,
    a = r.rng('dispatch', r.now);
  s.stop = r.now + 4600 + r.level * 420 + a.int(1600);
  s.next = r.now + 1500;
  s.phase = 'move';
  r.wait(24);
}
export const rules: Rules<Depot> = {
  dailyRounds: 4,
  init(r) {
    const a = r.rng(),
      count = 3 + Math.floor(r.level * 0.65);
    const bots = a
      .shuffle(range(9))
      .slice(0, count)
      .map((v) => {
        const angle = (a.int(360) * Math.PI) / 180;
        return {
          x: 66 + (v % 3) * 134,
          y: 66 + Math.floor(v / 3) * 134,
          vx: Math.sin(angle),
          vy: Math.cos(angle),
        };
      });
    r.wait(1950);
    return {
      bots,
      carry: a.shuffle(range(count)).slice(0, 1 + Math.floor(r.level / 3)),
      pick: [],
      phase: 'show',
      pairs: [],
      identified: r.state?.identified ?? 0,
      possible: r.state?.possible ?? 0,
      transfer: 0,
      next: 0,
      stop: 0,
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.phase !== 'check') return;
    const i = choice(input, s.bots.length);
    if (i >= 0) {
      if (s.pick.includes(i)) s.pick = s.pick.filter((v) => v !== i);
      else if (s.pick.length < s.carry.length) s.pick.push(i);
      return;
    }
    if (input !== 'ok' || s.pick.length !== s.carry.length) return;
    const hits = s.pick.filter((v) => s.carry.includes(v)).length,
      ok = hits === s.carry.length;
    s.identified += hits;
    s.possible += s.carry.length;
    if (!ok) r.points += Math.round((155 * hits) / s.carry.length);
    r.judge(ok, 240 + r.streak * 27, hits + ' of ' + s.carry.length + ' carriers');
    s.phase = 'reveal';
    if (!r.progressive) r.round++;
    r.wait(1450);
  },
  alarm(r) {
    const s = r.state;
    if (r.progressive && s.phase === 'reveal' && r.round < 3) {
      // Introduce the new carriers before motion starts, keeping previous checks.
      r.next();
      return;
    }
    if (r.progressive ? s.phase === 'reveal' : r.round === 4) {
      if (!r.progressive) r.round--;
      const total = s.possible;
      r.finish(s.identified + ' of ' + total + ' carriers identified', {
        accuracy: s.identified / total, mistakes: total - s.identified,
        answers: { correct: s.identified, attempts: total },
      });
      return;
    }
    if (s.phase === 'show' || s.phase === 'reveal') {
      s.pick = [];
      dispatch(r);
      return;
    }
    move(s.bots, 1.22 + r.level * 0.125);
    // Keep tiny variations in browser trigonometry from accumulating over thousands of collisions.
    for (const b of s.bots)
      for (const k of ['x', 'y', 'vx', 'vy'] as const) b[k] = Math.round(b[k] * 1e5) / 1e5;
    if (s.pairs.length && r.now >= s.transfer + 660) {
      for (const [a, b] of s.pairs) s.carry[s.carry.indexOf(a)] = b;
      s.pairs = [];
      s.next = r.now + 1950 - r.level * 130;
    }
    if (!s.pairs.length && r.now >= s.stop) {
      r.ready();
      s.phase = 'check';
      return;
    }
    if (!s.pairs.length && r.now >= s.next && s.stop - r.now > 970) {
      const edges = s.carry
        .flatMap((i) =>
          range(s.bots.length)
            .filter((j) => !s.carry.includes(j))
            .map((j) => [i, j, dist(s.bots[i], s.bots[j])]),
        )
        .sort((a, b) => a[2] - b[2]);
      for (const [i, j, d] of edges) {
        if (d > 176 || s.pairs.some(([u, v]) => u === i || v === j)) continue;
        s.pairs.push([i, j]);
        if (r.level < 7 || s.pairs.length === 2) break;
      }
      s.transfer = r.now;
    }
    r.wait(24);
  },
};
