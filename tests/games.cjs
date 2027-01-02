const ts = require('typescript'),
  fs = require('fs'),
  assert = require('node:assert/strict');
require.extensions['.ts'] = require.extensions['.tsx'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8').replace(/from '([.][^']+)\.js'/g, "from '$1.ts'"), {
      fileName: f,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText,
    f,
  );
require.extensions['.css'] = () => {};
const { Run, random, range, CURRENT_RULES_VERSION } = require('../src/play/engine.ts');

{
  const { rules, ...helpers } = require('../src/play/rules/Janus.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let count = 0;
    for (let i = 0; i < 80; i++) {
      const { word, top } = r.state;
      assert(word.length >= 3 && word.length <= (t < 4 ? 5 : 8));
      count += word.length % 2 === 0;
      r.action(i * 300, String(Number(!(top ? word.length % 2 === 0 : /^[aeiou]/.test(word)))));
    }
    assert.equal(count, 40);
    assert.equal(r.correct, 80);
    r.advance(45000);
    assert(r.result.mistakes > 0);
  }
  console.log('Janus OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Crosswire.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let a = 0;
    const counts = Array(t < 4 ? 4 : t < 7 ? 5 : 6).fill(0);
    for (let i = 0; i < 100; i++) {
      counts[r.state.count - 1]++;
      a += r.state.count === r.state.digit;
      r.action(i * 250, String(r.state.count - 1));
    }
    assert(Math.max(...counts) - Math.min(...counts) <= 1);
    assert(a > 0 && a < 100);
    assert.equal(r.best, 100);
  }
  console.log('Crosswire OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/FlightControl.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let conflict = 0;
    for (let i = 0; i < 64; i++) {
      const { alt, direction, heading } = r.state;
      const n = Math.cos((heading * Math.PI) / 180) > 0;
      assert(alt !== 10000);
      if (n !== alt > 10000) conflict++;
      r.action(300 * i, (direction ? n : alt > 10000) ? '0' : '1');
    }
    assert(conflict && conflict < 64);
    assert.equal(r.correct, 64);
  }
  console.log('FlightControl OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/BeaconRush.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let n = 0;
    for (let i = 0; i < 100; i++) {
      const s = r.state;
      assert.equal(new Set(s.size).size, 4);
      assert.equal(new Set(s.light).size, 4);
      n += s.size.indexOf(3) === s.light.indexOf(3);
      r.action(i * 260, String((s.brightness ? s.light : s.size).indexOf(3)));
    }
    assert(n && n < 100);
    assert.equal(r.correct, 100);
  }
  console.log('BeaconRush OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/RaceLine.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let conflict = 0;
    const centers = new Set(),
      headings = new Set();
    let upper = false,
      lower = false;
    const directions = new Set();
    const inputs = [];
    for (let i = 0; i < 100; i++) {
      directions.add(r.state.center);
      const [target, ...traffic] = r.state.cars;
      assert.equal(target.direction, r.state.center);
      assert.equal(traffic.length, t < 3 ? 4 : t < 6 ? 6 : t < 9 ? 8 : 10);
      centers.add(target.x + ',' + target.y);
      upper ||= r.state.cars.every((c) => c.y < 50);
      lower ||= r.state.cars.every((c) => c.y > 50);
      for (const [k, car] of r.state.cars.entries()) {
        assert(car.x >= 9 && car.x <= 91 && car.y >= 9 && car.y <= 91);
        headings.add(car.direction);
        for (const other of r.state.cars.slice(0, k)) {
          assert(Math.hypot(car.x - other.x, car.y - other.y) > 16);
        }
      }
      for (const axis of ['x', 'y']) {
        const mean = traffic.reduce((sum, car) => sum + car[axis], 0) / traffic.length;
        assert(Math.abs(target[axis] - mean) < 1e-6);
      }
      conflict += r.state.center !== traffic[0].direction;
      inputs.push([300 * i, String(r.state.center)]);
      r.action(...inputs.at(-1));
    }
    assert.equal(r.correct, 100);
    assert(conflict && conflict < 100);
    assert.equal(directions.size, 4);
    assert.equal(headings.size, 4);
    assert(centers.size > 85);
    if (t === 1) assert(upper && lower);
    const replay = new Run(rules, r.seed, t, inputs);
    assert.deepEqual(replay.state, r.state);
    assert.equal(replay.points, r.points);
  }
  console.log('RaceLine OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/SnapTwin.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    r.action(500, '1');
    assert.equal(r.attempts, 0);
    r.advance(1250);
    for (let i = 0; i < 50; i++) {
      const old = r.state.id;
      r.action(1500 + i * 500, r.state.same ? '1' : '0');
      assert.equal(old === r.state.id, r.state.same);
    }
    assert.equal(r.correct, 50);
  }
  console.log('SnapTwin OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/GalacticSurvey.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let i = 0; i < 14; i++) {
      const { fields, target } = r.state;
      assert(fields[target].length > fields[1 - target].length);
      r.action(r.now, '0');
      assert.equal(r.attempts, i);
      r.advance(r.due);
      r.action(r.now + 125, String(target));
      r.advance(r.due);
    }
    assert.equal(r.correct, 14);
  }
  console.log('GalacticSurvey OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/TimeRift.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    r.advance(r.due);
    while (r.round < r.state.n) r.advance(r.due);
    let seen = r.state.recent.slice();
    for (let i = 0; i < 40; i++) {
      const s = r.state;
      assert.equal(new Set(s.answers).size, 4);
      assert.equal(s.target, seen.at(-s.n));
      seen.push(s.current);
      r.action(r.now + 400, String(s.answers.indexOf(s.target)));
    }
    assert.equal(r.correct, 40);
  }
  console.log('TimeRift OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Alchemist.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let k = 0; k < 9; k++) {
      let old = r.state.bottles.flat();
      r.advance(r.due);
      r.advance(r.due);
      const s = r.state;
      assert.equal(old.filter((v, i) => s.bottles.flat()[i] !== v).length, 1);
      r.action(r.now + 100, String(s.target));
      const after = s.bottles.flat();
      r.advance(r.due);
      assert.deepEqual(after, r.state.bottles.flat());
    }
    assert.equal(r.correct, 9);
  }
  console.log('Alchemist OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/GhostTrail.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    while (!r.result) {
      const s = r.state;
      assert.equal(new Set(s.path).size, s.path.length);
      if (t === 1) {
        assert.equal(s.path.length, 2 + Math.floor(r.round / 3));
        assert.equal(s.n, 3);
        assert(r.due - r.now > 1000);
      }
      while (s.phase === 'watch') r.advance(r.due);
      for (const i of s.path) r.action(r.now + 200, String(i));
      r.advance(r.due);
    }
    assert.equal(r.state.perfect, 6);
  }
  console.log('GhostTrail OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Summit.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    while (!r.result) {
      r.advance(r.due);
      r.advance(r.due);
      const s = r.state;
      assert(s.values.every((v, i) => !i || s.values[i - 1] < v));
      for (const i of s.cells) r.action(r.now + 240, String(i));
      r.advance(r.due);
    }
    assert.equal(r.state.alt, 700);
  }
  console.log('Summit OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/WoodenMemory.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    while (!r.result) {
      r.action(r.now + 2000, 'ready');
      for (const [a, b] of r.state.steps) {
        assert(a !== 5 || b >= 5);
        assert(r.state.objects.includes(b));
        r.action(r.now + 100, 't' + a);
        r.action(r.now + 100, String(b));
      }
      r.advance(r.due);
    }
    assert.equal(r.result.accuracy, 1);
    assert(r.result.score > 1000);
  }
  console.log('WoodenMemory OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/AnatomyLab.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let step = 0; !r.result && step < 500; step++) {
      const s = r.state;
      assert.equal(s.patients.length, t < 5 ? 1 : t < 8 ? 2 : 3);
      if (s.phase !== 'open') {
        r.advance(r.due);
        continue;
      }
      const i = s.tray.find((i) => !s.patients[s.active].includes(i));
      assert.notEqual(i, undefined);
      r.action(r.now + 100, String(i));
    }
    assert.equal(r.result.accuracy, 1);
  }
  console.log('AnatomyLab OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Sleight.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let i = 0; i < 300 && !r.result; i++) {
      const s = r.state;
      if (s.phase === 'pick') r.action(r.now + 300, String((s.slots[0] + 1) % 3));
      else if (s.phase === 'ask') {
        const n = s.bag[s.qColor],
          enough = n >= s.qty;
        r.action(r.now + 150, enough ? '1' : '0');
        assert.equal(s.bag[s.qColor], enough ? n - s.qty : n);
      } else r.advance(r.due);
    }
    assert.equal(r.result.accuracy, 0);
    assert.equal(r.state.checks, 5);
  }
  // A ten-ball removal is immediately followed by a new addition in this run.
  const sequence = new Run(rules, '15', 1);
  const transfers = [];
  while (!sequence.result && transfers.length < 20) {
    const s = sequence.state;
    if (s.phase === 'ask' || s.phase === 'pick') {
      sequence.action(sequence.now + 100, s.phase === 'ask' ? '1' : String(s.slots[0]));
      continue;
    }
    const phase = s.phase;
    if (phase === 'add' || phase === 'remove') {
      transfers.push(phase === 'add' ? s.count : s.removed ? -s.qty : 0);
      assert.equal(sequence.due - sequence.now, helpers.transferMs[phase]);
      sequence.advance(sequence.due - 1);
      assert.equal(sequence.state.phase, phase);
    }
    sequence.advance(sequence.due);
    if (phase === 'remove' && !sequence.result) assert.equal(sequence.state.phase, 'add');
  }
  assert.deepEqual(transfers, [4, 0, 4, 0, 4, 0, 2, -10, 1, 4, -9]);
  console.log('Sleight OK');
}
function solveTeaGardens(r) {
  for (let k = 0; k < 3; k++) {
    const s = r.state;
    r.advance(r.now + 15000);
    assert(s.changes > 1);
    while (s.cups.length) {
      const q = [[s.at, []]],
        seen = new Set();
      let solution;
      for (const [j, path] of q) {
        if (seen.has(j)) continue;
        seen.add(j);
        if (s.cups.includes(j)) {
          solution = path;
          break;
        }
        [-s.n, 1, s.n, -1].forEach((delta, d) => {
          if (s.open[j + delta]) q.push([j + delta, path.concat(d)]);
        });
      }
      assert(solution);
      const before = s.cups.length;
      for (const d of solution) {
        r.advance(r.now + 90);
        r.action(r.now, String(d));
      }
      assert.equal(s.cups.length, before - 1);
      assert.deepEqual(s.delivery, { tile: s.at, time: r.now });
    }
    r.advance(r.due);
  }
  assert.equal(r.result.accuracy, 1);
}
{
  const { rules } = require('../src/play/rules/TeaCups.ts');
  // All four keys keep the same axis in garden coordinates, including after full turns.
  for (let board = 0; board < 8; board++) {
    const r = new Run(rules, 'turns', 1);
    const s = r.state;
    const center = 4 * s.n + 4;
    s.board = board;
    s.open.fill(true);
    s.cups = [0];
    for (const [key, delta] of [-s.n, 1, s.n, -1].entries()) {
      s.at = center;
      r.action(0, String(key));
      assert.equal(s.at, center + delta);
    }
  }
  const r = new Run(rules, 'serving', 1);
  const s = r.state;
  s.open[s.at + 1] = true;
  s.cups = [s.at + 1, s.at + 2];
  r.action(0, '0'); // Hedge
  assert.equal(s.cups.length, 2);
  r.action(100, '1');
  assert.equal(s.cups.length, 1);
  r.action(200, '3');
  r.action(300, '1'); // Already served
  assert.equal(s.cups.length, 1);
  assert.equal(s.delivery.time, 100);
  for (let t = 1; t <= 10; t++) solveTeaGardens(new Run(rules, 'demo' + t, t));
  console.log('TeaCups OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/MessageMatch.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let k = 0; k < 4; k++) {
      const s = r.state;
      assert.equal(s.capacity, t <= 2 ? 3 : t <= 6 ? 2 : 1);
      r.advance(r.now + 180000);
      assert.equal(r.round, k);
      assert.equal(r.due, Infinity);
      const opt = helpers.shortest(s);
      assert(opt.spent <= s.budget);
      if (s.priority >= 0) {
        const early = helpers.shortest(s, 10 * s.mail.length);
        assert(early.spent <= s.budget);
        assert(early.spent > opt.spent);
      }
      r.action(r.now, String(opt.path[0]));
      const moved = structuredClone(s);
      r.action(r.now, 'undo');
      r.action(r.now, 'reset');
      assert.deepEqual(s, moved);
      for (const j of opt.path.slice(1)) {
        r.action(r.now + 300, String(j));
        assert(s.mail.filter((v) => v === 1).length <= s.capacity);
      }
      assert(s.solved);
      r.advance(r.due);
    }
    assert.equal(r.correct, 4);
    assert(r.result.score >= 4 * 220);
  }
  const timed = (delay) => {
    const r = new Run(rules, 'guide', 1);
    for (const i of helpers.shortest(r.state).path) r.action(delay, String(i));
    return r.points;
  };
  assert.equal(timed(1000) - timed(60000), 20);
  assert.equal(timed(30000) - timed(60000), 10);
  assert.equal(timed(60000), timed(3600000));
  const full = new Run(rules, 'full', 7);
  Object.assign(full.state, { posts: [1, 4, 2, 5], mail: [0, 0], budget: 30 });
  for (const i of [1, 2]) full.action(100, String(i));
  assert.deepEqual(full.state.mail, [1, 0]);
  assert.match(full.feedback, /full/);
  for (const i of [1, 4, 1, 2]) full.action(200, String(i));
  assert.deepEqual(full.state.mail, [2, 1]);
  full.state.budget = full.state.spent + full.state.edges.find(([a, b]) => a === 1 && b === 2)[2];
  full.action(300, '1');
  assert.equal(full.points, 35);
  assert.equal(full.attempts, 1);
  full.advance(full.due);
  assert.equal(full.round, 1);
  console.log('Message Match capacity-aware routes, irreversible moves, energy and untimed play OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/OrderUp.ts');
  assert.deepEqual(helpers.clueLines([
    { a: 4, b: 2, k: 0 }, { a: 1, b: 3, k: 1 }, { a: 4, b: 0, k: 0 },
    { a: 2, b: 1, k: 0 }, { a: 4, b: 1, k: 0 }, { a: 4, b: 0, k: 3 },
  ]), ['Burger skips seats 1, 2, 3', 'Taco just left of Cake', 'Soup skips seat 2', 'Burger next to Pizza']);
  const retries = new Run(rules, 'retries', 4);
  assert(!retries.state.conflict);
  retries.action(20, 'serve');
  assert.equal(retries.attempts, 0, 'incomplete table');
  retries.action(100, 'none');
  retries.action(200, 'none');
  assert.equal(retries.attempts, 1, 'repeated Impossible');
  assert.equal(retries.state.errors, 1);
  const table = new Run(rules, 'move-meals', 1);
  const [a, b, c] = table.state.tray;
  const moves = [];
  function arrange(inputs, plates, selected = -1) {
    for (const input of inputs) {
      const event = [moves.length * 100, input];
      moves.push(event);
      table.action(...event);
    }
    assert.deepEqual(table.state.plates, plates);
    assert.equal(table.state.selected, selected);
    assert.equal(table.attempts, 0);
  }
  arrange(['m' + a, '0', '0'], [a, -1, -1], a);
  arrange(['2'], [-1, -1, a]);
  arrange(['m' + b, '1', '2', '1'], [-1, a, b]);
  arrange(['1', 'cancel'], [-1, a, b]);
  arrange(['1', '1'], [-1, -1, b]);
  arrange(['drop:' + b + ':0', 'drop:' + c + ':2'], [b, -1, c]);
  arrange(['drop:' + c + ':0'], [c, -1, b]);
  arrange(['drop:' + c + ':kitchen'], [-1, -1, b]);
  arrange(['m' + a, '2'], [-1, -1, a]);
  arrange(['drop:9:0', 'drop:' + b + ':9', 'drop:', '1'], [-1, -1, a]);
  assert.deepEqual(new Run(rules, 'move-meals', 1, moves).state, table.state);
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let none = 0;
    while (!r.result) {
      const s = r.state,
        solutions = helpers.orders(s.tray).filter((p) => s.clues.every((c) => helpers.fits(p, c)));
      assert.equal(solutions.length, Number(!s.conflict));
      if (s.conflict) {
        r.action(r.now, 'none');
        none++;
      } else {
        for (let i = s.plates.length - 1; i >= 0; i--) {
          r.action(r.now, 'm' + solutions[0][i]);
          r.action(r.now, String(i));
        }
        r.action(r.now, 'serve');
      }
      assert(s.served);
      r.advance(r.due);
    }
  }
  console.log('OrderUp OK');
}
function solveWaterworks(r) {
  while (!r.result) {
    const s = r.state;
    assert.equal(s.missing.length, new Set(s.missing).size);
    for (const i of s.missing) {
      const j = s.tray.indexOf(s.seq[i]);
      assert(j >= 0);
      r.action(r.now, 'v' + j);
      r.action(r.now, String(i));
    }
    r.action(r.now, 'test');
    assert(s.flow);
    r.advance(r.due);
  }
  assert.equal(r.correct, 5);
}
{
  const { rules } = require('../src/play/rules/Waterworks.ts');
  for (let t = 1; t <= 10; t++) solveWaterworks(new Run(rules, 'demo' + t, t));
  console.log('Waterworks OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Shapesmith.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (const [name, [x, y], edges] of helpers.forms) {
      let [u, v] = edges.at(-1);
      for (const [a, b, c, d] of edges)
        for (const [i, j] of c === undefined
          ? [[a, b]]
          : [
              [c, d],
              [a, b],
            ]) {
          assert((u - x) * (j - y) - (v - y) * (i - x) > 0, name);
          u = i;
          v = j;
        }
    }
    for (let j = 0; j < 4; j++) {
      const s = r.state;
      assert.equal(
        s.pieces.reduce((a, p) => a + p.edges, 0),
        helpers.forms[s.id][2].length,
      );
      for (const i of s.order) {
        r.action(r.now, 'p' + i);
        for (let k = 0; k < 8 && s.angles[i] % 360; k++) r.action(r.now, 'left');
        r.action(r.now, String(i));
        assert(s.locked[i]);
      }
      r.advance(r.due);
    }
    assert.equal(r.result.accuracy, 1);
  }
  console.log('Shapesmith OK');
}
{
  const { rules, solve, at, stepMs } = require('../src/play/rules/Jester.ts');
  for (let t = 1; t <= 10; t++) {
    for (let seed = 0; seed < 20; seed++) {
      const a = new Run(rules, 'court' + seed, t);
      for (let m = 0; m < 4; m++) {
        const s = a.state,
          initial = s.pos,
          key = s.key;
        // Independently search backwards from the arch with no key requirement.
        // Even the longest possible route must touch a patrol square.
        const patrol = new Set(s.loops.flat());
        const open = new Set(range(s.n * s.n).filter((i) => !s.walls.includes(i) && !patrol.has(i)));
        assert(open.has(initial) && open.has(s.exit));
        if (key >= 0) assert(open.has(key));
        const pending = [s.exit];
        open.delete(s.exit);
        while (pending.length) {
          const v = pending.pop();
          for (const next of [v - s.n, v + s.n, v - 1, v + 1]) {
            if (Math.abs((next % s.n) - (v % s.n)) <= 1 && open.delete(next)) pending.push(next);
          }
        }
        assert(open.has(initial), 'Patrol-free bypass on tier ' + t + ', seed ' + seed + ', court ' + m);
        assert(s.walls.some((v) => v < s.n || v % s.n === 0));
        assert(s.walls.some((v) => v >= initial || v % s.n === s.n - 1));
        s.loops.forEach((loop, i) => {
          for (const [k, v] of loop.entries()) {
            const w = at(loop, k + 1),
              dx = Math.abs((w % s.n) - (v % s.n)),
              dy = Math.abs(Math.floor(w / s.n) - Math.floor(v / s.n));
            assert.equal(Math.max(dx, dy), 1);
            assert(!s.walls.includes(v));
            if (i === 1) assert(dx === dy);
            if (i === 0 || i === 2) assert(dx * dy === 0);
            if (i === 2 && k % 3 === 0) {
              const a = at(loop, k + 2),
                b = at(loop, k + 3);
              assert.equal(a - w, w - v);
              assert.notEqual(Math.abs(b - a), Math.abs(w - v));
            }
          }
        });
        for (let j = 0; j < 72; j++) assert.equal(new Set(s.loops.map((l) => at(l, j))).size, s.loops.length);
        a.action(a.now, 'execute');
        a.action(a.now, 'wait');
        a.action(a.now, 'undo');
        assert.deepEqual(s.route, []);
        a.action(a.now, 'wait');
        a.action(a.now, 'clear');
        for (const d of solve(s)) a.action(a.now + 20, d === 4 ? 'wait' : String(d));
        assert.equal(s.route.at(-1), s.exit);
        assert(s.route.some((v) => patrol.has(v)));
        a.advance(a.now + 60000);
        assert.equal(a.due, Infinity);
        assert.equal(s.turn, 0);
        assert.equal(s.key, key);
        assert.equal(s.pos, initial);
        assert.equal(a.correct, m);
        const planned = s.route.slice();
        a.action(a.now, 'execute');
        a.action(a.now, 'undo');
        a.action(a.now, 'wait');
        assert.deepEqual(s.route, planned);
        for (const [i, v] of planned.entries()) {
          a.advance(a.due);
          assert.equal(s.pos, v);
          assert.equal(s.turn, i + 1);
          if (i + 1 < planned.length) assert.equal(a.due - a.now, stepMs);
        }
        assert.equal(a.correct, m + 1);
        a.advance(a.due);
      }
      assert(a.result);
    }
  }
  // Drafting a collision must not hint at the guard's future position.
  const run = new Run(rules, 'trap', 1);
  run.state.walls = [];
  run.state.loops = [[10, 15, 16, 11]];
  run.action(1, '0');
  assert.equal(run.state.phase, 'plan');
  assert.equal(run.feedback, '');
  run.action(10, 'execute');
  run.advance(run.due);
  assert.equal(run.feedback, 'Captured');
  assert.equal(run.attempts, 0);
  run.advance(run.due);
  assert.equal(run.round, 0);
  assert.equal(run.state.chance, 2);
  assert.equal(run.state.pos, 20);
  assert.equal(run.state.turn, 0);
  assert.equal(run.due, Infinity);
  run.action(run.now + 100, '0');
  run.action(run.now + 100, 'execute');
  run.advance(run.due);
  run.advance(run.due);
  assert.equal(run.round, 1);
  assert.equal(run.state.chance, 1);
  assert.equal(run.attempts, 1);
  assert.equal(run.points, 0);
  // Try every cardinal move and wait, against every adjacent guard step
  // (including diagonals). Compare to the two simultaneous trajectories.
  const probe = new Run(rules, 'contact', 1);
  const board = { ...probe.state, pos: 12, walls: [], key: -1 };
  for (const [d, to] of [7, 13, 17, 11, 12].entries()) {
    for (let a = 0; a < 25; a++) {
      if (a === 12) continue;
      for (let b = 0; b < 25; b++) {
        if (Math.max(Math.abs((a % 5) - (b % 5)), Math.abs(Math.floor(a / 5) - Math.floor(b / 5))) !== 1)
          continue;
        const trial = new Run(rules, 'contact', 1);
        trial.state = { ...board, loops: [[a, b]], route: [] };
        trial.action(5, d === 4 ? 'wait' : String(d));
        trial.action(10, 'execute');
        const headOn =
          (12 % 5) + (to % 5) === (a % 5) + (b % 5) &&
          2 + Math.floor(to / 5) === Math.floor(a / 5) + Math.floor(b / 5);
        const hit = headOn ? 'swap' : to === b ? 'meeting' : undefined;
        const arrival = 10 + (headOn ? stepMs / 2 : stepMs);
        trial.advance(arrival - 1);
        assert.equal(trial.state.turn, 0);
        assert.equal(trial.state.pos, 12);
        assert.equal(trial.feedback, '');
        trial.advance(arrival);
        assert.equal(trial.state.turn, 1);
        assert.equal(trial.state.capture?.kind, hit);
        assert.equal(trial.state.phase, hit ? 'done' : 'plan');
        assert.equal(trial.attempts, 0, 'first capture leaves the court ungraded');
      }
    }
  }
  // Follow across a loop boundary, collect a key, then replan at rest.
  const follow = new Run(rules, 'tail', 1);
  follow.state = { ...board, start: { pos: 12, key: 14 }, loops: [[14, 19, 18, 13]], turn: 3, key: 14, route: [] };
  follow.action(0, '1');
  follow.action(0, '1');
  follow.action(0, 'execute');
  follow.advance(stepMs);
  assert.equal(follow.state.pos, 13);
  assert.equal(follow.state.key, 14);
  follow.advance(2 * stepMs);
  assert.equal(follow.state.key, -1);
  assert.equal(follow.state.phase, 'plan');
  assert.equal(follow.attempts, 0);
  // A head-on collision after picking up the key restores the locked arch.
  follow.action(follow.now + 100, '3');
  follow.action(follow.now + 100, '2');
  follow.action(follow.now + 100, 'execute');
  follow.advance(follow.due);
  follow.advance(follow.due);
  assert.equal(follow.state.capture?.kind, 'swap');
  follow.advance(follow.due);
  assert.equal(follow.state.key, 14);
  assert.equal(follow.state.pos, 12);
  assert.equal(follow.state.chance, 2);
  assert.deepEqual(follow.state.route, []);
  assert.equal(follow.state.capture, undefined);
  // A second guard can still land on a square the first just left.
  const meet = new Run(rules, 'meeting', 1);
  meet.state = {
    ...board,
    loops: [
      [13, 14],
      [8, 13],
    ],
    route: [],
  };
  meet.action(0, '1');
  meet.action(0, 'execute');
  meet.advance(stepMs);
  assert.deepEqual(meet.state.capture, { guard: 1, from: 12, kind: 'meeting' });
  const path = { ...board, loops: [[13, 18, 19, 14]], route: [], exit: 14 };
  assert.deepEqual(solve(path), [1, 1]);
  const inputs = [
    [10, 'wait'],
    [20, 'wait'],
    [30, 'execute'],
  ];
  const replay = new Run(rules, 'resume', 5, inputs);
  replay.advance(replay.due);
  assert.equal(replay.state.turn, 1);
  assert.equal(replay.state.phase, 'run');
  replay.advance(replay.due);
  assert.equal(replay.state.turn, 2);
  assert.equal(replay.state.phase, 'plan');
  assert.equal(replay.due, Infinity);
  // On each seeded court, wait on the first patrol crossing until caught,
  // then escape on the second chance. Replaying the inputs must agree.
  const retry = new Run(rules, 'second-chance', 5);
  const log = [];
  const play = input => {
    log.push([retry.now + 150, input === 4 ? 'wait' : String(input)]);
    retry.action(...log.at(-1));
  };
  for (let court = 0; court < 4; court++) {
    const original = structuredClone(retry.state);
    const route = solve(original);
    for (const d of route) {
      play(d);
      if (original.loops.flat().includes(retry.state.route.at(-1))) break;
    }
    for (let i = 0; i < 20; i++) play(4);
    play('execute');
    while (retry.state.phase === 'run') retry.advance(retry.due);
    assert(retry.state.capture);
    retry.advance(retry.due);
    assert.equal(retry.round, court);
    assert.equal(retry.attempts, court);
    assert.deepEqual(retry.state, { ...original, chance: 2, capture: undefined });
    route.forEach(play);
    play('execute');
    while (retry.state.phase !== 'plan' && !retry.result) retry.advance(retry.due);
  }
  assert.equal(retry.result.score, 1160);
  assert.deepEqual(retry.result.answers, { correct: 4, attempts: 4 });
  const replayRetry = new Run(rules, retry.seed, retry.tier, log);
  replayRetry.advance(retry.now);
  assert.deepEqual(replayRetry.result, retry.result);
  console.log('Jester two chances per court, key reset, scoring and replay OK');
}
require('./runes.cjs');
require('./pace.cjs');
{
  const { rules, ...helpers } = require('../src/play/rules/Wired.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    const s = r.state;
    assert(s.posts.length >= 4 && s.posts.length <= 9);
    s.mode = 0;
    for (const e of ['10', '32', 'submit']) r.action(0, e);
    assert.equal(r.points, 0);
    r.action(1, 'undo');
    r.action(2, 'submit');
    r.advance(500);
    r.action(510, '01');
    r.action(520, 'submit');
    assert.equal(r.correct, 1);
    for (const mode of [0, 1, 2, 3]) {
      if (mode === 3 && s.posts.length < 5) continue;
      s.mode = mode;
      s.known = [];
      s.links = mode === 3 ? ['03', '13', '34', '02'] : mode === 1 ? ['02', '12'] : ['03', '13'];
      assert(!helpers.check(s));
      s.links.push('01');
      assert(!helpers.check(s));
    }
    r.advance(45000);
    assert(r.result);
  }
  console.log('Wired OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Equilibrium.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    r.advance(45000);
    assert.equal(r.result.score, 0);
    assert(r.state.falls > 0 && r.state.misses > 0);
    const a = new Run(rules, 'demo' + t, t);
    for (let i = 0; i < 45000; i += 40) {
      a.advance(i);
      const s = a.state;
      a.action(
        i,
        String(Math.round(100 + Math.max(-100, Math.min(100, (-3 * s.x - 2 * s.v - s.force) / 0.014)))),
      );
      if (s.symbol === s.target) a.action(i, 'match');
    }
    a.advance(45000);
    assert(a.result.score > 1100);
    assert.equal(a.state.falls, 0);
    const q = new Run(rules, 'demo' + t, t);
    q.action(0, '200');
    q.advance(10000);
    assert(q.state.falls > 0);
    assert.equal(q.state.tilt, 100);
  }
  console.log('Equilibrium OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/CargoRelay.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let pairs = 0;
    for (let i = 0; i < 4; i++) {
      while (r.state.phase !== 'check') {
        r.advance(r.due);
        const s = r.state;
        assert.equal(s.carry.length, new Set(s.carry).size);
        pairs = Math.max(pairs, s.pairs.length);
        s.bots.forEach((a, i) =>
          s.bots.slice(i + 1).forEach((b) => assert(Math.hypot(a.x - b.x, a.y - b.y) > 57)),
        );
      }
      r.state.carry.forEach((k) => r.action(r.now, String(k)));
      r.action(r.now, 'ok');
    }
    r.advance(r.due);
    assert.equal(r.result.accuracy, 1);
    assert(pairs >= (t >= 7 ? 2 : 1));
  }
  console.log('CargoRelay OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/PowerGrid.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    const s = r.state;
    let shortage = false;
    for (let i = 0; i < 45000; i += 100) {
      r.advance(i);
      shortage ||= s.short;
      for (const j of [0, 1])
        s.blocks.forEach((b, k) => {
          for (let h = 0; h < Math.abs(b.need - b.power) + 4; h++)
            if (j ? b.power < b.need : b.power > b.need) r.action(i, String(2 * k + j));
          assert(b.need >= 1 && b.need <= 7);
          assert(b.life >= 0 && b.life <= 100);
          assert(helpers.spare(s) >= 0);
        });
    }
    r.advance(45000);
    assert(r.result.score > 1040);
    assert.equal(shortage, t >= 7);
  }
  console.log('PowerGrid OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Oddity.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let i = 0; i < 16; i++) {
      const s = r.state,
        v = s.items.map((g) => JSON.stringify(g)),
        k = s.uniqueIdx;
      assert.equal(v.filter((a) => v.indexOf(a) === v.lastIndexOf(a)).length, 1);
      assert.equal(v.indexOf(v[k]), v.lastIndexOf(v[k]));
      r.action(i * 200, '' + ((k + 1) % v.length));
      r.action(i * 200 + 100, '' + k);
    }
    r.advance(45000);
    assert.equal(r.result.accuracy, 0.5);
    assert.equal(r.result.mistakes, 16);
  }
  console.log('Oddity OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Tricks.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let j = 0; j < 8; j++) {
      r.advance(r.due);
      for (const k of r.state.board.targets) r.action(r.now, '' + k);
      assert.equal(r.state.phase, 'review');
      r.advance(r.due);
    }
    assert.equal(r.result.score, r.correct * 50);
  }
  console.log('Tricks OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/Kingdom.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let j = 0; j < 12; j++) {
      const b = r.state.board,
        i = b.town.findIndex((v, i) => !v && !b.landed[i]);
      if (t < 5) assert.equal(b.turn, 0);
      if (t < 7) assert.notEqual(b.turn, 180);
      assert(i >= 0);
      r.action(r.now, '' + i);
      r.action(r.now, '' + i);
      assert.equal(r.correct, j + 1);
      while (r.state.fold) r.advance(r.due);
    }
    r.advance(45000);
    assert.equal(r.result.accuracy, 1);
  }
  console.log('Kingdom OK');
}
require('./tiers.cjs');
const { manifest, normalize, scale, editionKey } = require('../src/play/daily.ts'),
  { registry } = require('../src/play/registry.ts');
{
  const { GAME_TUTORIALS } = require('../src/play/tutorials.ts');
  const { GAMES } = require('../src/engine/categories.ts');
  const playable = GAMES.filter((game) => game.implemented).map((game) => game.id);
  assert.deepEqual(Object.keys(GAME_TUTORIALS).sort(), playable.sort());
  for (const [id, frames] of Object.entries(GAME_TUTORIALS)) {
    assert(frames.length >= 2, id);
    const { seed, events, elapsed } = frames.at(-1).replay;
    if (id === 'expedition') {
      const { practiceJournal, move, dawn, complete, expeditionScore } = require('../src/play/journal.ts');
      const state = events.reduce((s, [, input]) => move(s, input), practiceJournal(seed));
      assert.equal(state.actions, 0);
      assert.equal(state.distance, 6);
      assert(!complete(state));
      const morning = dawn(state, 1);
      assert.equal(morning.day, 2);
      assert.equal(morning.actions, 3);
      const end = ['rest', 'explore', 'explore'].reduce(move, morning);
      assert(complete(end));
      assert.equal(dawn(end, 2), end);
      assert.equal(expeditionScore(end, 1).metrics[0].value, '10/10');
      assert(complete(['rest', 'rest', 'rest'].reduce(move, morning)));
      continue;
    }
    // Check the scripted moves against the live rules, including delayed
    // transitions like the ghost disappearing or Black's automatic reply.
    const run = new Run(registry[id], seed, 1);
    for (const [ms, input] of events) {
      run.action(ms, input);
      assert.equal(run.attempts, run.correct, id + ' demo: ' + run.feedback);
    }
    run.advance(elapsed);
    if (id === 'steam-and-pour') {
      assert(run.state.blocks.every((b) => b.need === b.power));
    } else {
      assert(run.correct > 0 && run.correct === run.attempts, id);
    }
  }
  console.log('Guided demos OK', playable.length);
}
const { GAME_MAP, categoriesOf } = require('../src/engine/categories.ts');
const ids = new Set(),
  days = new Set();
for (let i = 0; i < 400; i++) {
  const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
    table = manifest(date);
  assert.deepEqual(manifest(date), table);
  assert.equal(table.rulesVersion, CURRENT_RULES_VERSION);
  assert.deepEqual(table.slots.map(s => s.level), [1, 1, 1, 1, 1]);
  assert.equal(table.slots.length, 5);
  assert.equal(new Set(table.slots.map(s => s.category)).size, 5);
  assert.equal(new Set(table.slots.map(s => s.id)).size, 5);
  assert.equal(table.slots[0].level, scale[table.slots[0].id][0]);
  assert(table.slots.every(s => scale[s.id][1] === 10));
  const matrix = table.slots.find((s) => s.id === 'tricks-recall');
  if (matrix) {
    const game = new Run(registry[matrix.id], matrix.seed, matrix.level, [], table.rulesVersion, true, true);
    assert.equal(game.untimed, false);
    assert.equal(game.state.tileCount, 4);
    game.advance(game.due);
    for (const tile of game.state.board.targets) game.action(game.now + 100, String(tile));
    game.advance(game.due);
    assert.equal(game.state.tileCount, 5);
  }
  for (const slot of table.slots) {
    assert(categoriesOf(GAME_MAP[slot.id]).includes(slot.category));
    assert(!GAME_MAP[slot.id].persistent);
    assert(!categoriesOf(GAME_MAP[slot.id]).includes('strategy'), slot.id);
    assert.notEqual(slot.category, 'strategy');
  }
  days.add(table.slots.map((s) => s.id).join());
  for (const s of table.slots) {
    ids.add(s.id);
    assert(s.level >= scale[s.id][0] && s.level <= scale[s.id][1]);
    assert.equal(normalize(s, { accuracy: 1, score: s.target * 2 }), 100);
    const rule = registry[s.id];
    assert(rule);
    if (i < 80) {
      const a = new Run(rule, s.seed, s.level, [], table.rulesVersion, false, true),
        b = new Run(rule, s.seed, s.level, [], table.rulesVersion, false, true);
      a.advance(4000);
      b.advance(4000);
      assert.deepEqual(a.state, b.state);
    }
  }
}
assert(days.size > 350);
assert.deepEqual(
  ids,
  new Set(Object.keys(registry).filter((id) => !categoriesOf(GAME_MAP[id]).includes('strategy'))),
);
require('./daily-progression.cjs')(ids, solveTeaGardens, solveWaterworks);
require('./daily-pacing.cjs');
require('./game-hud.cjs');
console.log('Manifest and registry OK', days.size);
async function dailyTest() {
  const { sql, pg } = await require('./database.cjs').database();
  const realNow = Date.now;
  try {
    const db = require('../api/_db.ts');
    db.setDevelopmentSql(sql);
    const api = require('../api/daily.ts');
    await db.ensureSchema();
    const { getManifest, dailyWindow } = require('../api/_challenge.ts');
    for (const [date, begin, end] of [
      ['2026-01-01', '2026-01-01T06:00Z', '2026-01-02T06:00Z'],
      ['2026-03-08', '2026-03-08T06:00Z', '2026-03-09T05:00Z'],
      ['2026-07-01', '2026-07-01T05:00Z', '2026-07-02T05:00Z'],
      ['2026-11-01', '2026-11-01T05:00Z', '2026-11-02T06:00Z'],
    ]) {
      const start = Date.parse(begin), reset = Date.parse(end);
      assert.equal(dailyWindow(start - 1).reset, start);
      assert.deepEqual(dailyWindow(start), { date, reset });
      assert.deepEqual(dailyWindow(reset - 1), { date, reset });
      assert.notEqual(dailyWindow(reset).date, date);
    }
    let clock = Date.UTC(2026, 11, 17, 12);
    Date.now = () => clock;
    const accounts = require('./accounts.cjs');
    await accounts.register('alice','bob','legacy','summit','testfcr','testparallax','paced');
    // This suite jumps across years of simulated clock time. Session expiry is tested separately.
    await sql`UPDATE mm_logins SET expires='2100-01-01'`;
    const load = async (user = 'alice') =>
      (await api.GET(accounts.get(user))).json();
    // A compatible frozen lineup remains playable even after rule changes.
    const date = '2026-12-17';
    const published = { date, rulesVersion: 5, scoringVersion: 1, slots: [
      ['memory','tricks-recall',1,2600], ['attention','vanguard',2,2200],
      ['flexibility','split-axis',3,2100], ['reasoning','breaker-box',1,1250],
      ['speed','polar-drift',3,1170],
    ].map(([category,id,level,target]) => ({category,id,level,target,seed:[date,category,id,'puzzle'].join('|')})) };
    await sql`INSERT INTO mm_daily(day,data) VALUES (${editionKey(date)},${JSON.stringify(published)}::jsonb)`;
    const [one, two] = await Promise.all([load(), load('bob')]);
    assert.deepEqual(one, two);
    const guest = await load('');
    const { guestAttempt, withGuestProgress } = require('../src/components/guestDaily.ts');
    const local = guestAttempt(guest.slots[1]);
    assert.equal(local.challenge.seed, published.slots[1].seed);
    local.challenge.onAction([100, '0']);
    await local.flush();
    assert(withGuestProgress(guest).slots[1].started);
    const reopened = guestAttempt(guest.slots[1]);
    assert.deepEqual(reopened.challenge.events, [[100, '0']]);
    await reopened.flush({ score: 2200, accuracy: 1, summary: 'Complete' });
    assert.equal(withGuestProgress(guest).slots[1].outcome.points, 100);
    assert.equal(guestAttempt(guest.slots[1]), undefined);
    const changed = { ...guest.slots[1], version: '7.1' };
    assert.equal(guestAttempt(changed), undefined, 'a rules update keeps completed guest scores');
    assert(guestAttempt({ ...changed, guestSeed: 'tomorrow' }));
    assert.deepEqual(await load(), one);
    assert.equal(one.slots.length, 5);
    const m = await getManifest(one.date);
    assert.deepEqual(m, published);
    assert.notDeepEqual(m, manifest(one.date));
    assert.equal((await sql`SELECT day FROM mm_daily`).length, 1);
    // Keep the receipt from each response, just as the browser does. Only
    // positive full-game fixtures opt into playing through each round.
    const attempts = new Map();
    async function post({ playRounds, ...values }, handler = api) {
      const body = { username: 'alice', date: one.date, game: 'vanguard', ...values };
      const { username, date, game, events } = body;
      const key = [username, date, game].join('/');
      const current = attempts.get(key);
      if (playRounds && events?.length) {
        const slot = (await getManifest(date)).slots.find(s => s.id === game);
        const rules = game === 'shapesmith' && current.rulesVersion < 6
          ? require('../src/play/rules/Shapesmith.ts').legacyRules : registry[game];
        const run = new Run(rules, current.seed, slot.level, [], current.rulesVersion, false, true);
        const end = clock;
        let last = -1;
        for (const [i, [at, input]] of events.entries()) {
          run.advance(at);
          if (run.round !== last && i >= current.count) {
            clock = current.session + at;
            const saved = await post({ username, date, game, action: 'save', elapsed: at, events: events.slice(0, i+1) });
            assert.equal(saved.status, 200, game + ' checkpoint ' + i + ': ' + await saved.text());
          }
          last = run.round;
          run.action(at, input);
        }
        clock = end;
      }
      const response = await handler.POST(new Request('http://localhost/', {
        method: 'POST', headers: accounts.headers(username),
        body: JSON.stringify({ session: current?.session, challenge: current?.challenge, ...body }),
      }));
      if (handler === api && response.ok) {
        const data = await response.clone().json();
        if (data.session) attempts.set(key, { ...data, count: data.events.length });
        else if (data.challenge) Object.assign(current, data);
      }
      return response;
    }
    assert.equal((await post({ date: '2026-12-19', action: 'start' })).status, 409);
    const start = async (game = 'vanguard') => (await post({ action: 'start', game })).json();
    const starts = await Promise.all([start(), start()]);
    assert.deepEqual(starts[0], starts[1]);
    assert.equal((await post({ action: 'save', events: [[500, '1']] })).status, 409);
    clock += 1000;
    for (const events of [[[0, '1']], [[500, '1'], [500, '0']]]) {
      assert.equal((await post({ action: 'finish', events })).status, 409);
    }
    const races = await Promise.all([0, 1].map((i) => post({ action: 'save', events: [[700, String(i)]] })));
    assert.deepEqual(races.map((r) => r.status).sort(), [200, 409]);
    const resumed = await start();
    assert.equal(resumed.events.length, 1);
    assert.equal(resumed.elapsed, 1000);
    assert.equal((await post({ action: 'save', challenge: starts[0].challenge, events: resumed.events })).status, 409);
    assert.equal((await post({ action: 'save', untimed: true, events: resumed.events })).status, 400);
    assert.equal((await post({ action: 'save', events: [] })).status, 409);
    // Leaving with a checkpoint freezes the official simulation, even if
    // more than the entire time limit passes before the player returns.
    clock += 2000;
    assert.equal(
      (await post({ action: 'pause', events: resumed.events, elapsed: 2900, session: resumed.session }))
        .status,
      200,
    );
    clock += 46000;
    const again = await start();
    assert.deepEqual(again.events, resumed.events);
    assert.equal(again.elapsed, 2900);
    assert(!again.result);
    assert.equal(
      (await post({ action: 'pause', events: again.events, session: resumed.session })).status,
      409,
    );
    assert.equal((await post({ action: 'finish', events: again.events, elapsed: 45000 })).status, 200);
    assert(!(await load()).slots[1].outcome);
    clock += 43000;
    const expired = await (await post({ action: 'finish', events: again.events })).json();
    assert(expired.result);
    assert.equal((await start()).result.raw, expired.result.raw);
    assert.equal((await post({ action: 'finish', score: 9999, events: [] })).status, 200);
    assert.deepEqual(await start(), expired);
    assert.equal((await load('bob')).slots[1].started, false);
    const bob = (action, extra = {}) => post({ username: 'bob', action, ...extra }).then((r) => r.json());
    await bob('start');
    clock += 3500;
    await bob('pause', { events: [] });
    clock += 3600000;
    const empty = await bob('start');
    assert.equal(empty.elapsed, 3500);
    assert(!empty.result);
    clock += 100000;
    // Closing a browser without a successful pause cannot expire a game either.
    assert.equal((await bob('start')).elapsed, 3500);
    // Old zero with no input is recoverable. New legitimate zeros stay locked.
    await sql`UPDATE mm_attempts SET elapsed_ms=NULL,clock_origin=NULL,result='{"raw":0,"points":0}'::jsonb WHERE username='bob' AND day=${editionKey(date)}`;
    assert.equal((await load('bob')).slots[1].outcome, null);
    for (const slot of published.slots.filter((s) => s.id !== 'vanguard')) {
      await sql`INSERT INTO mm_attempts(day,username,game,version,started,result)
        VALUES (${editionKey(date)},'bob',${slot.id},'5.1',${clock},'{"raw":10,"points":1}'::jsonb)`;
    }
    const incomplete = await load('bob');
    assert.equal(incomplete.streak, 0);
    assert.equal(incomplete.leaders.length, 0);
    const recovered = await bob('start');
    assert.equal(recovered.elapsed, 0);
    clock += 45000;
    const genuine = await bob('finish', { events: [] });
    assert.equal(genuine.result.points, 0);
    assert.deepEqual(await bob('start'), genuine);
    assert.equal((await load('bob')).streak, 1);
    assert.equal((await load('bob')).leaders[0].total, 4);
    // Complete the other four slots through the public API with genuine input logs.
    let expected = expired.result.points;
    for (const slot of one.slots) {
      if (slot.id === 'vanguard') continue;
      const { seed, rulesVersion } = await start(slot.id);
      const r = new Run(registry[slot.id], seed, slot.level, [], rulesVersion, false, true);
      const events = [];
      const act = r.action.bind(r);
      r.action = (time, input) => {
        time = Math.max(time, (events.at(-1)?.[0] ?? 0) + 100);
        events.push([time, input]);
        act(time, input);
      };
      switch (slot.id) {
        case 'tricks-recall': {
          for (let j = 0; j < 8; j++) {
            r.advance(r.due);
            for (const k of r.state.board.targets) r.action(r.now, '' + k);
            assert.equal(r.state.phase, 'review');
            r.advance(r.due);
          }
          assert.equal(r.result.score, r.correct * 50);
          break;
        }
        case 'split-axis': {
          let conflict = 0;
          for (let i = 0; i < 64; i++) {
            const { alt, direction, heading } = r.state;
            const n = Math.cos((heading * Math.PI) / 180) > 0;
            assert(alt !== 10000);
            if (n !== alt > 10000) conflict++;
            r.action(300 * i, (direction ? n : alt > 10000) ? '0' : '1');
          }
          assert(conflict && conflict < 64);
          assert.equal(r.correct, 64);
          r.advance(45000);
          break;
        }
        case 'breaker-box':
          solveWaterworks(r);
          break;
        case 'plot-line': {
          const helpers = require('../src/play/rules/OrderUp.ts');
          let none = 0;
          while (!r.result) {
            const s = r.state,
              solutions = helpers.orders(s.tray).filter((p) => s.clues.every((c) => helpers.fits(p, c)));
            assert.equal(solutions.length, Number(!s.conflict));
            if (s.conflict) {
              r.action(r.now, 'none');
              none++;
            } else {
              for (let i = s.plates.length - 1; i >= 0; i--) {
                r.action(r.now, 'm' + solutions[0][i]);
                r.action(r.now, String(i));
              }
              r.action(r.now, 'serve');
            }
            assert(s.served);
            r.advance(r.due);
          }
          break;
        }
        case 'polar-drift':
          solveTeaGardens(r);
          break;
      }
      clock += r.now;
      const response = await post({ action: 'finish', game: slot.id, events, score: 123456, playRounds: true });
      const { result } = await response.json();
      assert.equal(result.raw, r.result.score);
      assert.equal(result.points, normalize(slot, r.result));
      expected += result.points;
    }
    const done = await load();
    assert.equal(done.streak, 1);
    assert.equal(done.leaders.find((row) => row.username === 'alice').total, expected);
    assert.equal(done.slots.filter((s) => s.outcome).length, 5);
    // The set survives UTC midnight and rolls exactly at midnight in Chicago.
    assert.equal(one.reset, Date.parse('2026-12-18T06:00Z'));
    clock = one.reset - 1;
    assert.equal((await load()).date, date);
    assert.deepEqual(await start(), expired);
    clock++;
    const stale = await post({ action: 'finish', events: [] });
    assert.equal(stale.status, 409);
    assert.equal((await stale.json()).reset, true);
    const next = await load();
    assert.equal(next.date, '2026-12-18');
    assert.equal(next.streak, 1);
    assert(next.slots.every((s) => !s.started && !s.outcome));
    assert.equal(next.leaders.length, 0);
    assert(!withGuestProgress(await load('')).slots.some(s => s.started));

    // Use a real dated Rune Forge slot, including an official save on a reveal.
    const forgeDay = range(120)
      .map((i) => manifest(new Date(clock + i * 86400000).toISOString().slice(0, 10)))
      .find((day) => day.slots.some((slot) => slot.id === 'reasonable') &&
        day.slots.some(s => s.category === 'memory' && s.id !== 'sous-chef'));
    const slot = forgeDay.slots.find((slot) => slot.id === 'reasonable');
    clock = Date.parse(forgeDay.date + 'T12:00Z');
    let began = clock;
    const forgePost = async (action, events) => {
      const response = await post({ action, events, date: forgeDay.date, game: slot.id, playRounds: true });
      assert.equal(response.status, 200);
      return response.json();
    };
    const a = await forgePost('start');
    const b = await (
      await post({ action: 'start', username: 'bob', date: forgeDay.date, game: slot.id })
    ).json();
    assert.equal(a.seed, slot.seed);
    assert.equal(b.seed, a.seed);
    const inputs = [];
    let player = new Run(registry[slot.id], a.seed, slot.level, [], a.rulesVersion, false, true);
    const play = (input) => {
      inputs.push([player.now + 500, input]);
      player.action(...inputs.at(-1));
    };
    for (let level = 0; level < 3; level++) {
      for (let i = 0; i < player.state.streakTarget; i++) {
        play(player.state.current.compatible ? 'yes' : 'no');
        player.advance(player.due);
      }
      assert.equal(player.state.phase, 'reveal');
      clock = began + player.now;
      if (!level) {
        await forgePost('save', inputs);
        clock += 3000;
        began += 3000; // The simulation did not run between checkpoint and resume.
        const saved = await forgePost('start');
        const resumed = new Run(registry[slot.id], saved.seed, slot.level, saved.events, saved.rulesVersion, false, true);
        resumed.advance(saved.elapsed);
        assert.deepEqual(resumed.state, player.state);
        player = resumed;
      }
      play('continue');
    }
    clock = began + player.now;
    const completed = await forgePost('finish', inputs);
    assert.equal(completed.result.raw, player.result.score);
    assert.equal(completed.result.points, 100);
    assert.deepEqual(await forgePost('start'), completed);
    console.log('Rune Forge official daily seed, resume, replay and final score OK');

    // The old UTC edition may include Strategy and completed attempts. It must
    // not lock the fresh Central edition, even for a game that appears in both.
    const transition = '2027-07-02';
    const fresh = manifest(transition);
    const excluded = ['pirates-journey', 'checkmate', 'kiln', 'stormwatch', 'wildframe', 'expedition'];
    const legacySlots = [fresh.slots[0], ...excluded.slice(0, 4).map(id => ({
      id, category: GAME_MAP[id].category, level: 1, target: scale[id][2], seed: transition + '|' + id,
    }))];
    const old = { ...fresh, slots: legacySlots };
    await sql`INSERT INTO mm_daily(day,data) VALUES (${transition},${JSON.stringify(old)}::jsonb)`;
    const priorKey = transition + '@central-balanced';
    const priorEdition = { ...fresh, rulesVersion: 11, slots: fresh.slots.map(s => ({
      ...s, seed: [priorKey, s.category, s.id, 'puzzle'].join('|'),
    })) };
    await sql`INSERT INTO mm_daily(day,data) VALUES (${priorKey},${JSON.stringify(priorEdition)}::jsonb)`;
    for (const slot of priorEdition.slots) {
      await sql`INSERT INTO mm_attempts(day,username,game,version,started,result)
          VALUES (${priorKey},'bob',${slot.id},'11.1',${clock},'{"raw":50,"points":10}'::jsonb)`;
    }
    clock = Date.parse('2027-07-02T04:59:59.999Z');
    for (const slot of old.slots) {
      await sql`INSERT INTO mm_attempts(day,username,game,version,started,result)
          VALUES (${transition},'alice',${slot.id},'6.1',${clock},'{"raw":12,"points":5}'::jsonb)`;
    }
    const prior = await load();
    assert.equal(prior.date, '2027-07-01');
    assert.equal(prior.reset, clock + 1);
    clock++;
    const [central, second, anonymous] = await Promise.all([load(), load('bob'), load('')]);
    assert.equal(central.date, transition);
    assert.equal(central.reset, Date.parse('2027-07-03T05:00Z'));
    assert.equal(central.leaders.length, 0);
    assert.equal(central.streak, 1); // Preserve today’s existing credit only on the streak.
    assert.deepEqual(central.slots, second.slots);
    assert.equal(second.streak, 1);
    assert(second.slots.every(s => !s.started && !s.outcome));
    assert.equal((await sql`SELECT game FROM mm_attempts WHERE day=${priorKey}`).length, 5);
    assert.deepEqual(central.slots.map(s => s.id), fresh.slots.map(s => s.id));
    assert.deepEqual(anonymous.slots.map(s => s.guestSeed), fresh.slots.map(s => s.seed));
    for (const [i, slot] of anonymous.slots.entries()) {
      const oldGuest = { ...slot, guestSeed: priorEdition.slots[i].seed, version: '11.1' };
      await guestAttempt(oldGuest).flush({ score: 0, accuracy: 0, summary: 'Previous edition' });
      assert.equal(guestAttempt(oldGuest), undefined);
      assert(guestAttempt(slot), 'the same guest can replay the same game after the reset');
    }
    assert(central.slots.every(s => !excluded.includes(s.id) && !s.started && !s.outcome));
    for (const game of excluded) {
      const rejected = await post({ action: 'start', date: transition, game });
      assert.equal(rejected.status, 409);
    }
    const attempt = await post({ action: 'start', date: transition, game: fresh.slots[0].id });
    assert.equal((await attempt.json()).elapsed, 0);
    assert.equal((await sql`SELECT game FROM mm_attempts WHERE day=${transition}`).length, 5);
    clock = central.reset;
    assert.equal((await load()).streak, 1);
    console.log('Central midnight, daylight saving, fresh edition and Strategy exclusion OK');

    // Older editions stay playable, without reinterpreting old controls.
    const previous = { ...forgeDay, date: '2026-10-01', rulesVersion: 1 };
    clock = Date.parse(previous.date + 'T12:00Z');
    await sql`INSERT INTO mm_daily(day,data) VALUES (${editionKey(previous.date)},${JSON.stringify(previous)}::jsonb)`;
    const legacyStart = (game) => post({ action: 'start', date: previous.date, game });
    await sql`INSERT INTO mm_attempts(day,username,game,version,started,events)
      VALUES (${editionKey(previous.date)},'alice',${slot.id},'1.1',${clock},'[[0,"legacy-action"]]'::jsonb)`;
    const upgraded = await (await legacyStart(slot.id)).json();
    assert.equal(upgraded.rulesVersion, CURRENT_RULES_VERSION);
    assert.equal(upgraded.seed, slot.seed);
    assert.deepEqual(upgraded.events, []);
    const unchanged = previous.slots.find((s) => s.category === 'memory');
    assert.equal((await (await legacyStart(unchanged.id)).json()).seed, unchanged.seed);
    // Never reinterpret a previous formation.
    for (const rulesVersion of [1, 2, 3, 4, 5]) {
      const date = '2026-10-0' + (rulesVersion + 1);
      const legacy = { ...m, date, rulesVersion };
      clock = Date.parse(date + 'T12:00Z');
      await sql`INSERT INTO mm_daily(day,data) VALUES (${editionKey(date)},${JSON.stringify(legacy)}::jsonb)`;
      const game = 'vanguard';
      if (rulesVersion >= 5) {
        assert.equal((await post({ date, game, action: 'start' })).status, 200);
      } else {
        for (const action of ['save', 'finish']) {
          const response = await post({ date, game, action, events: [[100, '0']] });
          assert(!response.ok);
        }
        const fallback = await (await post({ date, game, action: 'start' })).json();
        assert.equal(fallback.rulesVersion, CURRENT_RULES_VERSION);
        assert.deepEqual(fallback.events, []);
        assert.equal(fallback.seed, legacy.slots.find((s) => s.id === game).seed);
      }
      const memory = legacy.slots.find((s) => s.category === 'memory');
      assert.equal((await (await post({ date, game: memory.id, action: 'start' })).json()).seed, memory.seed);
    }
    // The old edition allowed undo. Discard unfinished v6 moves once,
    // then pause past the old one-minute cut-off and replay all four maps.
    {
      const date = '2028-12-01', game = 'stray-dispatch';
      const item = { id: game, level: 4, seed: 'post', category: 'reasoning', target: 980 };
      const stored = { ...manifest(date), rulesVersion: 6, slots: [item] };
      const start = Date.parse(date + 'T12:00Z');
      clock = start;
      await sql`INSERT INTO mm_daily(day,data) VALUES (${editionKey(date)},${JSON.stringify(stored)}::jsonb)`;
      await sql`INSERT INTO mm_attempts(day,username,game,version,started,events)
        VALUES (${editionKey(date)},'alice',${game},'6.1',${clock},'[[0,"1"],[10,"undo"]]'::jsonb)`;
      const send = async (action, events) => (await post({ date, game, action, events, playRounds: true })).json();
      const fresh = await send('start');
      assert.deepEqual(fresh.events, []);
      assert.equal(fresh.rulesVersion, CURRENT_RULES_VERSION);
      const run = new Run(registry[game], fresh.seed, item.level, [], fresh.rulesVersion, false, true);
      const { shortest } = require('../src/play/rules/MessageMatch.ts');
      const events = [];
      while (!run.result) {
        for (const i of shortest(run.state).path) {
          events.push([run.now + 500, String(i)]);
          run.action(...events.at(-1));
          if (events.length === 1) {
            run.advance(90000);
            clock = start + run.now;
            await send('pause', events);
            clock += 600000;
            const resumed = await send('start');
            assert.equal(resumed.elapsed, 90000);
            assert.deepEqual(resumed.events, events);
          }
        }
        run.advance(run.due);
      }
      clock = start + run.now + 600000;
      const completed = await send('finish', events);
      assert.equal(completed.result.raw, run.result.score);
      assert.equal(completed.result.accuracy, 1);
      assert.deepEqual(await send('start'), completed);
    }
    await require('./accuracy.cjs')(post, load, day => { clock = day; });
    const strategy = require('./strategy.cjs');
    await strategy.testCampaign(post, (day) => { clock = day; });
    await strategy.testDaily(post, sql, (day) => { clock = day; });
    await require('./record.cjs')(sql, day => { clock = day; });
    clock = Date.UTC(2030, 0, 1, 12);
    await accounts.testAccounts(sql);
    console.log(
      'Daily edition fallback, pause/resume, active timeout, duplicate claims, standings and rollover OK',
    );
  } finally {
    Date.now = realNow;
    await pg.close();
  }
}
dailyTest().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
