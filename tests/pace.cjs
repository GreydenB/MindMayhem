const assert = require('node:assert/strict');
const { Run } = require('../src/play/engine.ts');
const { registry, trainingLength } = require('../src/play/registry.ts');
const { GAME_MAP } = require('../src/engine/categories.ts');
const { evaluateNextTier } = require('../src/engine/scoring.ts');
const { trainingIds } = require('../src/engine/training.ts');
const repaired = trainingIds(['checkmate', 'breaker-box', 'janus', 'oddity', 'windward']);
assert(!repaired.includes('checkmate'));
assert.equal(new Set(repaired).size, 5);
assert.deepEqual(repaired.slice(1), ['breaker-box', 'janus', 'oddity', 'windward']);
const updated = trainingIds(['retired', 'checkmate', 'janus', 'oddity', 'windward']);
assert(updated.every(id => GAME_MAP[id] && !GAME_MAP[id].persistent));
assert.equal(new Set(updated).size, 5);

const answer = {
  janus: s => Number(!(s.top ? s.word.length % 2 === 0 : /^[aeiou]/.test(s.word))),
  crosswire: s => s.count - 1,
  'split-axis': s => Number(!(s.direction ? s.heading < 90 : s.alt > 10000)),
  windward: s => (s.brightness ? s.light : s.size).indexOf(3),
  vanguard: s => s.center,
  'snap-twin': s => Number(s.same),
  'split-even': s => s.target,
  'shadow-trail': s => s.answers.indexOf(s.target),
  'wake-memory': s => s.target,
  oddity: s => s.uniqueIdx,
  'pack-and-fold': s => s.board.town.findIndex((v, i) => !v && !s.board.landed[i]),
  constellations: s => {
    if (s.mode === 4) {
      const paths = s.relays === 1 ? [[2], [2, 3], [3, 2]] :
        s.relays === 2 ? [[2, 3], [3, 2], [4, 2, 3]] : [[2, 3, 4], [3, 2, 4], [4, 3, 2]];
      const route = [0, ...paths[s.known.length], 1];
      return [...route.slice(1).map((v, i) => '' + route[i] + v), 'submit'];
    }
    const extra = s.mode === 1 ? ['02'] : s.mode === 3 ? ['02', '03', '04'] : [];
    const paths = [['01'], ['03', '13'], ['01', '03', '13']];
    return [...extra, ...paths[s.known.length], 'submit'];
  },
};
module.exports = { answer };
for (const [id, rules] of Object.entries(registry)) {
  if (!rules.duration) continue;
  const game = GAME_MAP[id];
  assert.equal(trainingLength(game, false), '45 seconds');
  if (!rules.rounds) {
    assert(['train-of-thought', 'steam-and-pour'].includes(id));
    const live = new Run(rules, 'test', 1, [], undefined, true);
    live.advance(45000);
    assert(live.result);
    continue;
  }
  assert.equal(trainingLength(game, true), id === 'constellations' ? '12 formations' : rules.rounds + ' rounds');
  for (let tier = 1; tier <= 10; tier++) {
    function play(delay) {
      const run = new Run(rules, 'pace', tier, [], undefined, true);
      const events = [];
      while (!run.result) {
        if (Number.isFinite(run.due)) {
          run.advance(run.due);
          continue;
        }
        assert.equal(run.remaining, Infinity);
        const study = run.round < run.warmup || run.state.phase === 'study';
        const inputs = study ? 'ready' : answer[id](run.state);
        for (const code of [inputs].flat()) {
          assert(events.length < 200, id);
          events.push([run.now + delay, String(code)]);
          run.action(...events.at(-1));
        }
      }
      assert.equal(run.roundNumber, rules.rounds, id);
      assert.equal(run.attempts, rules.rounds * (id === 'constellations' ? 3 : 1), id);
      assert.equal(run.result.accuracy, 1, id);
      assert(run.result.completed, id);
      assert.equal(evaluateNextTier(tier, run.result, game).delta, Number(tier < 10), id);
      const copy = new Run(rules, run.seed, tier, events, undefined, true);
      copy.advance(run.now);
      assert.deepEqual(copy.result, run.result);
      return run.result.score;
    }
    assert.equal(play(100), play(90000), id);
  }
}
for (const [tier, allowance] of [[1, 5], [2, 5], [3, 4], [4, 4], [5, 3], [7, 3], [8, 2], [9, 2]]) {
  for (const extra of [0, 1]) {
    const run = new Run(registry.crosswire, 'errors', tier, [], undefined, true);
    assert.equal(run.mistakesLeft, allowance);
    const log = [];
    while (!run.result) {
      const { count, options } = run.state;
      const miss = run.attempts < allowance || (extra && run.attempts === 29);
      log.push([run.now + 90000, String((count - 1 + Number(miss)) % options)]);
      run.action(...log.at(-1));
    }
    assert.equal(run.attempts, 30);
    assert.equal(run.result.completed, !extra);
    assert.equal(evaluateNextTier(tier, run.result, GAME_MAP.crosswire).delta, 1 - extra);
    assert.deepEqual(new Run(registry.crosswire, run.seed, tier, log, undefined, true).result, run.result);
  }
}
const early = new Run(registry.crosswire, 'early', 5, [], undefined, true);
for (let i = 0; i < 4; i++) early.action(i, String(early.state.count % early.state.options));
assert.equal(early.result.completed, false);
assert.equal(early.attempts, 4);
const daily = new Run(registry.crosswire, 'daily', 5, [], undefined, true, true);
assert.equal(daily.allowance, undefined);
daily.advance(45000);
assert(daily.result);
const wire = new Run(registry.constellations, 'wires', 10, [], undefined, true);
for (const e of ['02', 'undo', '13', 'reset', '01']) wire.action(100, e);
assert.equal(wire.attempts, 0);
wire.action(200, 'submit');
assert.equal(wire.mistakesLeft, 0);
wire.action(300, 'submit');
assert.equal(wire.result.completed, false);
const mosaic = new Run(registry.shapesmith, 'turns', 8, [], undefined, true);
for (let i = 0; i < 24; i++) mosaic.action(i, 'left');
assert.equal(mosaic.points, 0);
assert.equal(mosaic.attempts, 0);
assert.equal(mosaic.state.penalties, 0);
const wrongSlot = (mosaic.state.pick + 1) % mosaic.state.pieces.length;
mosaic.action(25, String(wrongSlot));
assert.equal(mosaic.mistakesLeft, 1);
const garden = new Run(registry['polar-drift'], 'garden', 1, [], undefined, true);
garden.advance(180000);
assert.equal(garden.round, 0);
assert.equal(garden.state.changes, 0);
const { open, at, n } = garden.state;
const dir = [-n, 1, n, -1].findIndex((d) => open[at + d]);
for (let i = 0; i < 12; i++) garden.action(garden.now + 5000, String((dir + 2 * (i % 2)) % 4));
assert.equal(garden.state.changes, 1);
console.log('Self-paced rounds, long answers, attainable promotions, replay and live clocks OK');
