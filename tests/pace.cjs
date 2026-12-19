const assert = require('node:assert/strict');
const { Run } = require('../src/play/engine.ts');
const { registry, trainingLength } = require('../src/play/registry.ts');
const { GAME_MAP } = require('../src/engine/categories.ts');
const { tierScoreTarget } = require('../src/engine/scoring.ts');
const { trainingIds } = require('../src/engine/training.ts');
const repaired = trainingIds(['checkmate', 'breaker-box', 'janus', 'oddity', 'windward']);
assert(!repaired.includes('checkmate'));
assert.equal(new Set(repaired).size, 5);
assert.deepEqual(repaired.slice(1), ['breaker-box', 'janus', 'oddity', 'windward']);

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
    const extra = s.mode === 1 ? ['02'] : s.mode === 3 ? ['02', '03', '04'] : [];
    const paths = [['01'], ['03', '13'], ['01', '03', '13']];
    return [...extra, ...paths[s.known.length], 'submit'];
  },
};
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
  assert.equal(trainingLength(game, true), rules.rounds + ' rounds');
  for (const tier of [1, 9]) {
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
      assert(run.result.score >= tierScoreTarget(game, tier), id);
      const copy = new Run(rules, run.seed, tier, events, undefined, true);
      copy.advance(run.now);
      assert.deepEqual(copy.result, run.result);
      return run.result.score;
    }
    assert.equal(play(100), play(90000), id);
  }
}
const garden = new Run(registry['polar-drift'], 'garden', 1, [], undefined, true);
garden.advance(180000);
assert.equal(garden.round, 0);
assert.equal(garden.state.changes, 0);
const { open, at, n } = garden.state;
const dir = [-n, 1, n, -1].findIndex((d) => open[at + d]);
for (let i = 0; i < 12; i++) garden.action(garden.now + 5000, String((dir + 2 * (i % 2)) % 4));
assert.equal(garden.state.changes, 1);
console.log('Self-paced rounds, long answers, attainable promotions, replay and live clocks OK');
