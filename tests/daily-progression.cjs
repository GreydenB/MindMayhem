const assert = require('node:assert/strict');
const { Run, range } = require('../src/play/engine.ts');
const { registry } = require('../src/play/registry.ts');
const { answer } = require('./pace.cjs');
const { shortest } = require('../src/play/rules/MessageMatch.ts');
const { orders, fits } = require('../src/play/rules/OrderUp.ts');

const daily = (id, tier = 1, events = [], version) =>
  new Run(registry[id], 'shared-' + id, tier, events, version, true, true);

// Feed the actual controls and clock, including study phases, animations and warmups.
function play(id, r, miss = false) {
  const stages = [], boards = [], log = [];
  const action = r.action.bind(r);
  r.action = (time, input) => {
    log.push([time, input]);
    action(time, input);
  };
  const press = input => r.action(r.now + 100, String(input));
  while (!r.result) {
    assert(log.length < 2000, id);
    const s = r.state;
    if (stages.at(-1) !== r.level) stages.push(r.level);
    if (r.rules.duration && !r.rules.rounds) {
      r.advance(r.now + 500);
      if (id === 'steam-and-pour') {
        assert.equal(s.blocks.length, r.level < 4 ? 3 : r.level < 8 ? 4 : 5);
      }
      continue;
    }
    const waiting = !answer[id] ? Number.isFinite(r.due) :
      r.round < r.warmup || s.fold || s.pulse || ['study', 'shut', 'review', 'scan', 'jump'].includes(s.phase);
    if (waiting) {
      assert(Number.isFinite(r.due), id);
      r.advance(r.due);
      continue;
    }
    if (answer[id]) {
      if (id === 'wake-memory') assert.equal(s.bottles.length, 2 + r.level);
      if (r.roundNumber === 2) assert(r.level > 1, id);
      if (id === 'shadow-trail') {
        assert.equal(s.n, 2);
        assert.equal(s.target, s.recent.at(-2));
        assert.equal(new Set(s.answers).size, 4);
      }
      if (id === 'pack-and-fold' && r.round === 7) assert.equal(s.board.turn, 180);
      const input = answer[id](s);
      for (const code of [input].flat()) press(code);
      continue;
    }
    switch (id) {
      case 'marsh-hop':
        boards.push([s.n, s.path]);
        if (miss) press((s.path[0] + 1) % (s.n * s.n));
        else s.path.forEach(press);
        break;
      case 'tricks-recall':
        boards.push([s.tileCount, [...s.board.targets]]);
        if (miss) range(s.board.gridSize ** 2).filter(i => !s.board.targets.has(i)).slice(0, 2).forEach(press);
        else s.board.targets.forEach(press);
        break;
      case 'monolith':
        boards.push(s.cells);
        if (miss) press(s.cells[1]);
        else s.cells.forEach(press);
        break;
      case 'pond-watch':
        boards.push([s.bots.length, s.carry.length]);
        s.carry.forEach(press);
        press('ok');
        break;
      case 'bellhop-tally':
        assert(s.bag.every(Number.isFinite));
        if (s.phase === 'pick') press(s.slots[0]);
        else press(s.bag[s.qColor] >= s.qty ? 0 : 1);
        break;
      case 'sous-chef':
        press('ready');
        for (const [tool, item] of s.steps) { press('t' + tool); press(item); }
        break;
      case 'low-tide':
        press(s.pool.find(i => !s.patients[s.active].includes(i)));
        break;
      case 'parallax':
        press(s.town.answer);
        break;
      case 'shapesmith':
        for (const i of s.order) {
          const dir = s.angles[i] <= 180 ? 'left' : 'right';
          for (let j = 0; j < s.minimum[i]; j++) press(dir);
          press(i);
        }
        break;
      case 'reasonable':
        press(s.phase === 'reveal' ? 'continue' : s.current.compatible ? 'yes' : 'no');
        break;
      case 'stray-dispatch':
        shortest(s).path.forEach(press);
        break;
      case 'plot-line':
        if (s.conflict) press('none');
        else {
          const seating = orders(s.tray).find(p => s.clues.every(c => fits(p, c)));
          seating.forEach((meal, i) => press('drop:' + meal + ':' + i));
          press('serve');
        }
        break;
      default: throw Error('Missing daily playthrough for ' + id);
    }
  }
  return { stages, boards, log };
}

module.exports = function (ids, solveTeaGardens, solveWaterworks) {
  assert.equal(ids.size, 28);
  for (const id of ids) {
    const run = daily(id, 9);
    assert.equal(run.level, 1, id);
    assert.equal(run.untimed, false, id);
    assert.deepEqual(run.state, daily(id, 1).state, id);
    const levels = [];
    // Watch board changes through the two existing full-game solvers.
    if (id === 'polar-drift' || id === 'breaker-box') {
      levels.push(run.level);
      const next = run.next.bind(run);
      run.next = () => { next(); levels.push(run.level); };
      (id === 'polar-drift' ? solveTeaGardens : solveWaterworks)(run);
    } else {
      const { stages, log, boards } = play(id, run);
      levels.push(...stages);
      const replay = daily(id, 1, log);
      replay.advance(run.now);
      assert.deepEqual(replay.result, run.result, id);
      if (['marsh-hop', 'tricks-recall', 'monolith'].includes(id)) {
        const missed = play(id, daily(id, 3), true);
        assert.deepEqual(missed.boards, boards, id);
        assert.deepEqual(missed.stages, stages, id);
      }
      if (id === 'marsh-hop') {
        assert.deepEqual(stages, [1, 3, 5, 6, 8, 10]);
        assert.deepEqual(boards.map(([side, path]) => [side, path.length]),
          [[3,2], [4,3], [4,4], [4,5], [4,7], [4,9]]);
      }
      if (id === 'pond-watch') assert.deepEqual(boards, [[3,1], [5,2], [7,3], [9,4]]);
    }
    assert.equal(levels[0], 1, id);
    assert.equal(levels.at(-1), 10, id);
    assert(levels.every((x, i) => !i || x > levels[i-1]), id);
    assert.equal(run.result.levelReached, 10, id);
    if (run.rules.duration) assert.equal(run.now, 45000, id);
    else assert.equal(levels.length, run.rules.dailyRounds, id);
    if (run.rules.rounds || !run.rules.duration) assert.equal(run.result.accuracy, 1, id);
    const { answers, accuracy, mistakes } = run.result;
    if (id === 'steam-and-pour') assert.equal(answers, undefined);
    else {
      assert.equal(accuracy, answers.correct / Math.max(1, answers.attempts), id);
      assert.equal(mistakes, answers.attempts - answers.correct, id);
    }
  }
  const frozen = daily('marsh-hop', 2, [], 11);
  const legacy = play('marsh-hop', frozen);
  assert.deepEqual(legacy.stages, [2]);
  assert(legacy.boards.every(([n]) => n === 3));
  console.log('Daily Five progression, mastery boards, identical recall after misses and v11 resumes OK');
};
