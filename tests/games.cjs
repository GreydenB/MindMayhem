const ts = require('typescript'),
  fs = require('fs'),
  assert = require('node:assert/strict');
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8').replace(/from '([.][^']+)\.js'/g, "from '$1.ts'"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText,
    f,
  );
const { Run, random, range } = require('../src/play/engine.ts');

{
  const { rules, ...helpers } = require('../src/play/rules/Janus.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let count = 0;
    for (let i = 0; i < 80; i++) {
      const { word, top } = r.state;
      assert(word.length >= 3 && word.length <= 5);
      count += word.length === 4;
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
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < 100; i++) {
      counts[r.state.count - 1]++;
      a += r.state.count === r.state.digit;
      r.action(i * 250, String(r.state.count - 1));
    }
    assert.deepEqual(counts, [25, 25, 25, 25]);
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
    for (let i = 0; i < 100; i++) {
      conflict += r.state.center !== r.state.outside;
      r.action(300 * i, String(r.state.center));
    }
    assert.equal(r.correct, 100);
    assert(conflict && conflict < 100);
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
      if (t < 6) assert.equal(s.patients.length, 1);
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
  console.log('Sleight OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/TeaCups.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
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
        for (const d of solution) {
          r.advance(r.now + 90);
          r.action(r.now, String((((d - s.pad) % 4) + 4) % 4));
        }
      }
      r.advance(r.due);
    }
    assert.equal(r.result.accuracy, 1);
  }
  console.log('TeaCups OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/MessageMatch.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    let pr = 0;
    for (let k = 0; k < 4; k++) {
      const s = r.state;
      const opt = helpers.shortest(s);
      assert(opt.spent <= s.budget);
      if (s.priority >= 0) {
        pr++;
        const early = helpers.shortest(s, 10 * s.mail.length);
        assert(early.spent <= s.budget);
        assert(early.spent > opt.spent);
      }
      r.action(r.now, String(opt.path[0]));
      r.action(r.now, 'undo');
      assert.equal(s.spent, 0);
      for (const j of opt.path) r.action(r.now + 300, String(j));
      assert(s.solved);
      r.advance(r.due);
    }
    assert.equal(r.correct, 4);
  }
  console.log('MessageMatch OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/OrderUp.ts');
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
{
  const { rules, ...helpers } = require('../src/play/rules/Waterworks.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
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
  const { rules, ...helpers } = require('../src/play/rules/Jester.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let j = 0; j < 20; j++) {
      const a = new Run(rules, 'court' + j, t);
      for (let m = 0; m < 4; m++) {
        const s = a.state;
        s.loops.forEach((l, i) =>
          l.forEach((v, k) => {
            const w = helpers.at(l, k + 1),
              dx = Math.abs((w % s.n) - (v % s.n)),
              dy = Math.abs(Math.floor(w / s.n) - Math.floor(v / s.n));
            assert([dx * dy === 0, dx === dy, dx * dy === 2, dx === dy || !dx || !dy][i]);
          }),
        );
        for (const d of helpers.solve(s)) a.action(a.now, d === 4 ? 'wait' : '' + d);
        assert.equal(a.correct, m + 1);
        a.advance(a.due);
      }
      assert(a.result);
    }
  }
  console.log('Jester OK');
}
{
  const { rules, ...helpers } = require('../src/play/rules/RuneForge.ts');
  for (let t = 1; t <= 10; t++) {
    const r = new Run(rules, 'demo' + t, t);
    for (let j = 0; j < 3; j++) {
      const s = r.state,
        valid = range(256)
          .map((i) => i.toString(4).padStart(4, '0'))
          .filter((v) => helpers.accept(s.rule, v));
      assert(valid.length >= 48);
      const forge = (d) => {
        d.split('').forEach((v, k) => r.action(r.now, '' + (4 * k + Number(v))));
        r.action(r.now, 'forge');
      };
      forge(valid[0]);
      forge(valid[0]);
      assert.equal(r.streak, 1);
      forge(
        range(256)
          .map((i) => i.toString(4).padStart(4, '0'))
          .find((d) => !valid.includes(d)),
      );
      assert.equal(r.streak, 0);
      forge(valid[0]);
      assert.equal(r.streak, 0);
      valid.slice(1, 4).forEach(forge);
      r.advance(r.due);
    }
    assert.equal(r.result.mistakes, 3);
  }
  console.log('RuneForge OK');
}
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
const { names, localDay, review, respond } = require('../src/play/roll.ts');
assert.equal(names.length, 100);
assert.equal(new Set(names).size, 100);
assert.equal(
  localDay(new Date('2026-12-17T01:00Z'), 'America/Chicago') + 1,
  localDay(new Date('2026-12-17T01:00Z'), 'UTC'),
);
let album;
for (let day = 0; day < 100; day++) {
  album = review(day, 'a', 4, album);
  assert(album.questions.some((q) => q.reverse));
  while (!album.result) {
    const i = album.index,
      q = album.questions[i],
      answer =
        album.study.length || album.answer !== null
          ? -1
          : i === 0
            ? q.options.find((o) => o !== q.face)
            : q.face;
    album = respond(album, answer, 1500);
  }
  assert.equal(album.result.mistakes, 1);
  assert.equal(album, review(day, 'a', 1, album));
  assert.equal(album, respond(album, -1, 1));
}
assert.equal(Object.keys(album.history).length, 100);
console.log('100 albums OK');
const { manifest, normalize, scale } = require('../src/play/daily.ts'),
  { registry } = require('../src/play/registry.ts');
const ids = new Set(),
  days = new Set();
for (let i = 0; i < 400; i++) {
  const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
    table = manifest(date);
  assert.deepEqual(manifest(date), table);
  assert.deepEqual(
    table.slots.map((s) => s.category),
    ['memory', 'attention', 'flexibility', 'reasoning', 'speed'],
  );
  days.add(table.slots.map((s) => s.id).join());
  for (const s of table.slots) {
    ids.add(s.id);
    assert(s.level >= scale[s.id][0] && s.level <= scale[s.id][1]);
    assert.equal(normalize(s, { accuracy: 1, score: s.target * 2 }), 100);
    const rule = registry[s.id];
    assert(rule);
    if (i < 80) {
      const a = new Run(rule, s.seed, s.level),
        b = new Run(rule, s.seed, s.level);
      a.advance(4000);
      b.advance(4000);
      assert.deepEqual(a.state, b.state);
    }
  }
}
assert(days.size > 350);
assert.equal(ids.size, 28);
assert(!ids.has('roll-call'));
console.log('Manifest and registry OK', days.size);
async function dailyTest() {
  const { sql, pg } = await require('./database.cjs').database();
  const realNow = Date.now;
  try {
    const db = require('../api/_db.ts');
    db.setDevelopmentSql(sql);
    const api = require('../api/daily.ts'),
      roll = require('../api/roll.ts');
    await db.ensureSchema();
    const { getManifest } = require('../api/_challenge.ts');
    let clock = Date.UTC(2026, 11, 17, 12);
    Date.now = () => clock;
    await sql`INSERT INTO mm_profiles(username,display_name) VALUES ('alice','Alice'),('bob','Bob')`;
    const load = async (user = 'alice') =>
      (await api.GET(new Request('http://localhost/?username=' + user))).json();
    const [one, two] = await Promise.all([load(), load('bob')]);
    assert.deepEqual(one, two);
    assert.equal(one.slots.length, 5);
    const m = await getManifest(one.date);
    assert.deepEqual(m, manifest(one.date));
    assert.equal((await sql`SELECT day FROM mm_daily`).length, 1);
    const post = (values, handler = api) =>
      handler.POST(
        new Request('http://localhost/', {
          method: 'POST',
          body: JSON.stringify({ username: 'alice', date: one.date, game: 'vanguard', ...values }),
        }),
      );
    assert.equal((await post({ date: '2026-12-19', action: 'start' })).status, 409);
    const start = async (game = 'vanguard') => (await post({ action: 'start', game })).json();
    const starts = await Promise.all([start(), start()]);
    assert.deepEqual(starts[0], starts[1]);
    assert.equal((await post({ action: 'save', events: [[500, '1']] })).status, 409);
    clock += 1000;
    const races = await Promise.all([0, 1].map((i) => post({ action: 'save', events: [[700, String(i)]] })));
    assert.deepEqual(races.map((r) => r.status).sort(), [200, 409]);
    const resumed = await start();
    assert.equal(resumed.events.length, 1);
    assert.equal(resumed.elapsed, 1000);
    assert.equal((await post({ action: 'save', events: [] })).status, 409);
    clock += 46000;
    const expired = await start();
    assert(expired.result);
    assert.equal((await start()).result.raw, expired.result.raw);
    assert.equal((await post({ action: 'finish', score: 9999, events: [] })).status, 200);
    assert.deepEqual(await start(), expired);
    assert.equal((await load('bob')).slots[1].started, false);
    // Complete the other four slots through the public API with genuine input logs.
    let expected = expired.result.points;
    for (const slot of one.slots) {
      if (slot.id === 'vanguard') continue;
      const { seed } = await start(slot.id);
      const r = new Run(registry[slot.id], seed, slot.level);
      const events = [];
      const act = r.action.bind(r);
      r.action = (time, input) => {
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
        case 'polar-drift': {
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
              for (const d of solution) {
                r.advance(r.now + 90);
                r.action(r.now, String((((d - s.pad) % 4) + 4) % 4));
              }
            }
            r.advance(r.due);
          }
          assert.equal(r.result.accuracy, 1);
          break;
        }
      }
      clock += r.now;
      const response = await post({ action: 'finish', game: slot.id, events, score: 123456 });
      const { result } = await response.json();
      assert.equal(result.raw, r.result.score);
      assert.equal(result.points, normalize(slot, r.result));
      expected += result.points;
    }
    const done = await load();
    assert.equal(done.streak, 1);
    assert.equal(done.leaders[0].total, expected);
    assert.equal(done.slots.filter((s) => s.outcome).length, 5);
    clock += 86400000;
    assert.equal((await load()).streak, 1);
    assert((await load()).slots.every((s) => !s.started));
    const open = async (params) =>
      (await (await post({ zone: 'America/Chicago', tier: 1, ...params }, roll)).json()).album;
    let album = await open({});
    assert.equal(album.study.length, 4);
    const rev = album.rev;
    album = await open({ action: -1, rev });
    assert.equal(album.study.length, 3);
    assert.deepEqual(await open({ action: -1, rev }), album);
    while (!album.result)
      album = await open({
        action: album.study.length || album.answer !== null ? -1 : album.questions[album.index].face,
        rev: album.rev,
        ms: 500,
      });
    assert.deepEqual(await open({}), album);
    assert.equal(album.result.accuracy, 1);
    console.log(
      'PostgreSQL manifest, attempts, expired timer, same-day lock, standings, rollover and album OK',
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
