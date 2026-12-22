import { type Rules, type Run, range, choice } from '../engine.js';
type Block = { need: number; power: number; life: number };
type Grid = { blocks: Block[]; supply: number; next: number; short: boolean; uptime: number; observations: number; dips: number };
export const spare = (s: Grid) => s.supply - s.blocks.reduce((a, b) => a + b.power, 0);
function demand(r: Run<Grid>) {
  const s = r.state,
    a = r.rng('demand', r.now),
    indices = a.shuffle(range(s.blocks.length));
  const max = r.level >= 7 ? 3 : r.level >= 4 ? 2 : 1;
  for (const i of indices.slice(0, r.level < 4 ? 1 : 1 + a.int(max))) {
    const b = s.blocks[i],
      diff = 1 + a.int(max);
    b.need += b.need + diff > 7 ? -diff : b.need - diff < 1 ? diff : a.pick([-diff, diff]);
  }
  // Maintain a feasible total between load spikes, without depending on player actions.
  let target = s.supply - (r.level < 4 ? 2 : 1);
  s.short = r.level >= 7 && r.now % 15000 >= 9000 && r.now % 15000 < 13000;
  if (s.short) target = s.supply + 2;
  let sum = s.blocks.reduce((v, b) => v + b.need, 0);
  for (const i of indices.reverse()) {
    const b = s.blocks[i];
    const change = Math.min(7 - b.need, Math.max(1 - b.need, target - sum));
    b.need += change;
    sum += change;
  }
  s.next = r.now + r.dailyWindow(3300 - r.level * 190, 3110, 2000) + a.int(6) * 100;
}
export const rules: Rules<Grid> = {
  duration: 45000,
  init(r) {
    const n = 3 + Number(r.level >= 4) + Number(r.level >= 8);
    r.wait(100);
    return {
      blocks: range(n).map((_, i) => ({ need: i === 0 ? 5 : i === 1 ? 3 : 4, power: 4, life: 100 })),
      supply: n * 4 + (r.level < 4 ? 2 : 1),
      next: 2600,
      short: false,
      uptime: 0,
      observations: 0,
      dips: 0,
    };
  },
  act(r, input) {
    const s = r.state,
      i = choice(input, s.blocks.length * 2);
    if (i < 0) return;
    const b = s.blocks[Math.floor(i / 2)];
    if (i % 2 && spare(s) > 0 && b.power < 7) b.power++;
    if (!(i % 2) && b.power) b.power--;
  },
  alarm(r) {
    const s = r.state;
    if (r.progressive && s.blocks.length < 3 + Number(r.level >= 4) + Number(r.level >= 8)) {
      // Keep existing settings and stability as the city expands.
      s.supply = (s.blocks.length + 1) * 4 + 1;
      s.blocks.push({ need: 4, power: Math.min(4, spare(s)), life: 100 });
    }
    if (r.now >= s.next) demand(r);
    s.observations += s.blocks.length;
    for (const b of s.blocks) {
      const deficit = b.need - b.power,
        old = b.life;
      b.life = Math.max(0, Math.min(100, old + (deficit > 0 ? -deficit * 0.87 : 0.7)));
      if (!b.life && old) s.dips++;
      const up = deficit <= 0;
      const credit = ((up ? (b.power === b.need ? 1 : 0.72) : 0) * b.life) / 100;
      s.uptime += Number(up);
      r.points += (credit * 1250) / (450 * s.blocks.length);
    }
    r.wait(100);
  },
  end(r) {
    const s = r.state;
    const uptime = s.uptime / s.observations;
    r.finish(Math.round(uptime * 100) + '% of building time powered', {
      levelReached: r.tier,
      accuracy: uptime,
      mistakes: s.dips,
      metrics: [{ label: 'Blackouts', value: String(s.dips) }],
    });
  },
};
