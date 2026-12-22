import { type Rules, type Random, choice } from '../engine.js';
export interface SearchGlyph {
  shape: 'star' | 'circle' | 'hex' | 'diamond';
  color: string;
  innerDot: boolean;
  hollow: boolean;
}

const COLORS = ['#38bdf8', '#f59e0b', '#ec4899', '#34d399', '#a855f7'];
const SHAPES: SearchGlyph['shape'][] = ['star', 'circle', 'hex', 'diamond'];

function glyphKey(g: SearchGlyph): string {
  return `${g.shape}|${g.color}|${g.innerDot}|${g.hollow}`;
}

function generateSearchBoard(level: number, a: Random, limit: number): { items: SearchGlyph[]; uniqueIdx: number } {
  const numPairs = Math.min(limit, level + 2);
  const pool: SearchGlyph[] = [];
  const usedKeys = new Set<string>();

  const makeOne = (): SearchGlyph => ({
    shape: a.pick(SHAPES),
    color: a.pick(COLORS),
    innerDot: a.chance(0.5),
    hollow: a.chance(0.45),
  });

  while (pool.length < numPairs + 1) {
    const g = makeOne();
    const k = glyphKey(g);
    if (!usedKeys.has(k)) {
      usedKeys.add(k);
      pool.push(g);
    }
  }

  const unique = pool[0];
  // Make the target share three features with a pair, without duplicating it.
  if (level >= 6) {
    const lookalikes = [
      { ...unique, innerDot: !unique.innerDot },
      { ...unique, hollow: !unique.hollow },
    ];
    for (const [i, glyph] of lookalikes.slice(0, level >= 10 ? 2 : 1).entries()) {
      if (!usedKeys.has(glyphKey(glyph))) pool[i + 1] = glyph;
    }
  }
  const paired = pool.slice(1);
  const all = a.shuffle([
    { glyph: unique, isUnique: true },
    ...paired.flatMap((g) => [
      { glyph: g, isUnique: false },
      { glyph: g, isUnique: false },
    ]),
  ]);

  return {
    items: all.map((x) => x.glyph),
    uniqueIdx: all.findIndex((x) => x.isUnique),
  };
}

export const rules: Rules<ReturnType<typeof generateSearchBoard> & { wrongIdx: number; errors: number }> = {
  duration: 45000,
  rounds: 10,
  dailyRounds: 13,
  init(r) {
    const limit = Math.max(12, r.level + 5);
    return { ...generateSearchBoard(r.progressive ? r.level : r.level + Math.floor(r.round * 0.7), r.rng(), limit), wrongIdx: -1, errors: 0 };
  },
  act(r, input) {
    const i = choice(input, r.state.items.length);
    if (i < 0) return;
    const ok = i === r.state.uniqueIdx;
    if (!ok) {
      r.state.errors++;
      r.judge(false, 0, !r.untimed && r.state.errors >= 3 ? '3 misses · next board' : 'Miss');
      r.response -= r.elapsed;
      r.state.wrongIdx = i;
      if (!r.untimed && r.state.errors >= 3) r.next();
      return;
    }
    r.judge(true, 95 + (r.level + r.round) * 15);
    r.next();
  },
  end(r) {
    r.finish(r.correct + ' unique symbols spotted on boards of up to ' + r.state.items.length + '.', {
      accuracy: r.attempts ? r.correct / r.attempts : 0,
      avgResponseMs: r.correct ? r.response / r.correct : undefined,
      metrics: [
        { label: 'Unique found', value: String(r.correct) },
        { label: 'False taps', value: String(r.attempts - r.correct) },
      ],
    });
  },
};
