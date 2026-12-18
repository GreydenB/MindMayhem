const assert = require('node:assert/strict');
const { Run, range } = require('../src/play/engine.ts');
const { registry } = require('../src/play/registry.ts');
const { GAMES } = require('../src/engine/categories.ts');
const { masteryTier, MAX_TIER, mergeTiers } = require('../src/engine/tiers.ts');
const { migrateTiers, migrateRecords } = require('../src/engine/migration.ts');
const { evaluateNextTier, tierScoreTarget } = require('../src/engine/scoring.ts');
const { review } = require('../src/play/roll.ts');

assert.equal(MAX_TIER, 10);
assert.equal(masteryTier(-1), 1);
assert.deepEqual(migrateTiers({ 'brain-shift': 9, janus: 2, expedition: 13 }), { janus: 9, expedition: 10 });
assert.equal(migrateRecords([{ gameId: 'expedition', timestamp: 1, tierPlayed: 13 }])[0].tierPlayed, 13);
assert.deepEqual(mergeTiers({ janus: 9, kiln: 5 }, { janus: 4, wildframe: 2 }), {
  janus: 9, kiln: 5, wildframe: 2,
});

// Conservative ceilings for perfect fixed-length runs. In particular, do
// not require an extra round, a specific random bonus, or a risky pass.
const reachable = {
  'breaker-box': 1250, shapesmith: 1112, 'plot-line': 1525, 'pirates-journey': 1160,
  reasonable: 1110, parallax: 1000, 'polar-drift': 1160, 'sous-chef': 1410,
  'marsh-hop': 1140, 'bellhop-tally': 1015, 'low-tide': 1060, 'roll-call': 1100,
  'pond-watch': 4 * 240 + 6 * 27, kiln: 1000, stormwatch: 1000, wildframe: 975,
};
for (const game of GAMES.filter((g) => g.implemented)) {
  for (let tier = 1; tier <= MAX_TIER; tier++) {
    const score = tierScoreTarget(game, tier);
    const failed = { accuracy: 0, score: 0, expeditionTier: tier };
    const win = { accuracy: 1, score, expeditionTier: Math.min(tier + 1, MAX_TIER) };
    const stay = { nextTier: tier, delta: 0 };
    assert.deepEqual(evaluateNextTier(tier, failed, game), stay, game.id);
    assert.deepEqual(evaluateNextTier(tier, win, game),
      tier === MAX_TIER ? stay : { nextTier: tier + 1, delta: 1 }, game.id);
    if (tier === MAX_TIER || game.id === 'expedition') continue;
    if (tier > 1) assert(score > tierScoreTarget(game, tier - 1), game.id);
    assert.deepEqual(evaluateNextTier(tier, { score, accuracy: 0.77 }, game), stay);
    assert.deepEqual(evaluateNextTier(tier, { score: score - 1, accuracy: 1 }, game), stay);
    if (reachable[game.id]) assert(score <= reachable[game.id], game.id + ' Tier ' + tier);
    if (game.id === 'roll-call') assert.equal(review(0, 'first', tier).questions.length, 6 + tier);
  }
}

// Compare actual puzzles, timers and constraints with the same seed. Some
// games change the later rounds first, or the probability of a distractor.
const rounds = {
  checkmate: 4, 'sous-chef': 4, shapesmith: 4, 'pirates-journey': 4, 'plot-line': 5,
  wildframe: 5, 'snap-twin': 2, 'low-tide': 4, 'bellhop-tally': 4, 'stray-dispatch': 4,
  'pack-and-fold': 4, 'split-even': 2, constellations: 4,
};
function puzzles(id, tier, seed) {
  const run = new Run(registry[id], 'tier-' + seed, tier);
  return range(rounds[id] ?? 1).map((round) => {
    if (round) run.next();
    if (id === 'steam-and-pour') run.advance(2600);
    if (id === 'monolith') run.advance(600);
    if (id === 'pond-watch') run.advance(2000);
    if (id === 'low-tide') {
      run.advance(run.due);
      run.action(run.now, String(run.state.pool[0]));
    }
    return JSON.stringify([run.due, run.state]);
  }).join('|');
}
for (const id of Object.keys(registry)) {
  for (let tier = 1; tier < MAX_TIER; tier++) {
    assert(range(512).some((seed) => puzzles(id, tier, seed) !== puzzles(id, tier + 1, seed)),
      id + ' stopped changing after Tier ' + tier);
  }
  assert.equal(puzzles(id, MAX_TIER, 0), puzzles(id, MAX_TIER + 1, 0), id);
}

// A miss can still make the next grid smaller within an earned tier.
const grid = new Run(registry['tricks-recall'], 'adaptive', 10);
assert.equal(grid.state.tileCount, 7);
grid.advance(grid.due);
for (const i of range(16).filter((x) => !grid.state.board.targets.has(x)).slice(0, 2))
  grid.action(grid.now, String(i));
grid.advance(grid.due);
assert.equal(grid.state.tileCount, 6);
assert.equal(grid.tier, 10);

// Daily Five must replay a saved v7 puzzle with its original generation.
const oldOrder = new Run(registry['sous-chef'], 'daily', 2, [], 7);
const newOrder = new Run(registry['sous-chef'], 'daily', 2);
assert.equal(oldOrder.state.steps.length, 3);
assert.equal(newOrder.state.steps.length, 4);
console.log('All game tiers, promotion thresholds, legacy replays, cap and in-session adaptation OK');
