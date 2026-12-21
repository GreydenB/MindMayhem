const assert = require('node:assert/strict');
const { Run, range } = require('../src/play/engine.ts');
const { registry } = require('../src/play/registry.ts');
const { GAMES } = require('../src/engine/categories.ts');
const { masteryTier, MAX_TIER, mergeTiers } = require('../src/engine/tiers.ts');
const { migrateTiers, migrateRecords } = require('../src/engine/migration.ts');
const { evaluateNextTier, tierAccuracyTarget, tierScoreTarget } = require('../src/engine/scoring.ts');
const { review, respond } = require('../src/play/roll.ts');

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
    const floor = tierAccuracyTarget(game, tier);
    if (floor) assert.deepEqual(evaluateNextTier(tier, { score, accuracy: floor - 0.01 }, game), stay);
    assert.deepEqual(evaluateNextTier(tier, { score: score - 1, accuracy: 1 }, game), stay);
    if (reachable[game.id]) assert(score <= reachable[game.id], game.id + ' Tier ' + tier);
    if (game.id === 'roll-call') assert.equal(review(0, 'first', tier).questions.length, 6 + tier);
  }
}

// Compare actual puzzles, timers and constraints with the same seed. Some
// games change the later rounds first, or the probability of a distractor.
const rounds = {
  'breaker-box': 5, checkmate: 4, 'sous-chef': 4, shapesmith: 4, 'pirates-journey': 4, 'plot-line': 5,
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
assert.equal(newOrder.state.steps.length, 2);

// Brief study windows still run in self-paced training, but the answer can wait.
const summit = new Run(registry.monolith, 'study', 1, [], undefined, true);
summit.advance(summit.due);
assert.equal(summit.state.cells.length, 3);
assert.equal(summit.due - summit.now, 2500);
summit.advance(90000);
assert.equal(summit.state.phase, 'recall');
for (const daily of [false, true]) {
  const matrix = new Run(registry['tricks-recall'], 'opening', 1, [], undefined, true, daily);
  const counts = [];
  while (!matrix.result) {
    matrix.advance(matrix.due);
    counts.push(matrix.state.tileCount);
    for (const tile of matrix.state.board.targets) matrix.action(matrix.now, String(tile));
    matrix.advance(matrix.due);
  }
  assert.deepEqual(counts, daily ? [4,5,6,7,8,9,10,11] : [3,4,5,6,6,6,6,6]);
}
for (let tier = 1; tier <= 10; tier++) {
  const trial = id => new Run(registry[id], 'levels', tier);
  assert.equal(trial('shadow-trail').state.n, 2);
  assert.equal(trial('checkmate').state.puzzle.mateIn, tier <= 2 ? 1 : tier <= 5 ? 2 : tier <= 8 ? 3 : 4);
  assert.equal(trial('plot-line').state.advanced, tier >= 4);
  assert.equal(trial('steam-and-pour').state.blocks.length, tier >= 8 ? 5 : tier >= 4 ? 4 : 3);
  assert.equal(trial('train-of-thought').state.change, 1900 - tier * 80);
  const lab = trial('low-tide');
  for (let i = 1; i < 4; i++) lab.next();
  assert.equal(lab.state.possible, [22,26,30,34,36,40,48,54,66,72][tier - 1]);
  const trail = trial('marsh-hop');
  assert.equal(trail.state.n, tier < 3 ? 3 : 4);
  for (let i = 0; i < 6 && tier < 6; i++) {
    const { path, n } = trail.state;
    for (let j = 1; j < path.length; j++) {
      assert(Math.abs(path[j] % n - path[j - 1] % n) <= 1);
      assert(Math.abs(Math.floor(path[j] / n) - Math.floor(path[j - 1] / n)) <= 1);
    }
    trail.state.perfect++;
    trail.next();
  }
}
let album = review(1, 'slow', 1);
while (album.study.length) album = respond(album, -1, 0);
const face = album.questions[0].face;
assert.deepEqual(respond(album, face, 90000, true).history, respond(album, face, 500).history);
const retry = review(2, 'slow', 1, { ...album, result: { accuracy: 0.5 } });
assert.equal(retry.questions.length, album.questions.length);
assert.equal(review(2, 'slow', 1, { ...album, result: { accuracy: 1 } }).questions.length, album.questions.length + 1);
assert.deepEqual(range(9).map(i => tierScoreTarget({ id: 'wildframe' }, i + 1)),
  [550,590,630,670,710,740,770,800,830]);
console.log('All game tiers, promotion thresholds, legacy replays, cap and in-session adaptation OK');
