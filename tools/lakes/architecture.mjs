import { cos, sin, PI, tint, rad, range } from './mesh.mjs';

const gold = 'ffb648',
  bronze = 'b75a3b',
  lit = { rgb: 'ffdf87', emission: 1 },
  slate = '443657';
const stone = 'ffe7cc',
  trim = 'fff8de',
  foot = 'dfb4a5';

export function pennant(m, y, paint, length = 2) {
  m.lathe(bronze, 0, y, 0, 0.052, length * 1.1, 0.042, 6);
  m.lathe(gold, 0, y + length * 1.09, 0, 0.14, 0.32, 0, 5);
  const a = m.group(0, y + length, 0, -m.yaw - 8, length / 2);
  const path = [
    [0, 0, 0],
    [0.91, 0.16, 0.17],
    [1.54, 0.03, -0.15],
    [2.45, 0.16, 0],
  ];
  for (let i = 1; i < path.length; i++) {
    const lower = ([x, y, z]) => [x, y - 0.72 + x * 0.18, z];
    a.face(i === 2 ? tint(paint, 0.73) : paint, path[i - 1], path[i], lower(path[i]), lower(path[i - 1]));
  }
}

export function pine(m, x, y, z, h, col, snow = false) {
  const a = m.group(x, y, z, x * 47, h);
  a.lathe('613652', 0, -0.025, 0, 0.057, 0.59, 0.035, 5);
  for (const [base, w, top] of [
    [0.19, 0.226, 0.73],
    [0.415, 0.183, 0.88],
    [0.62, 0.139, 1],
  ]) {
    a.lathe(col, 0, base, 0, w, top - base, 0, 6);
    if (snow) a.lathe('d6f3ff', 0, base + 0.069, 0, w * 0.92, top - base - 0.052, 0, 6);
  }
}

// An arch is a ring of voussoirs with an open centre, including the intrados.
export function vault(m, width, h, d, paint, point = 0.92) {
  const pier = width * 0.124,
    r = width * 0.5 - pier;
  const spring = h - r * point - 0.26;
  for (const s of [-1, 1]) {
    const x = (s * (width - pier)) / 2;
    m.box(paint, x, 0, 0, pier, spring, d);
    m.box(trim, x, 0, 0, pier + 0.19, 0.27, d + 0.15);
    m.box(foot, x, spring - 0.18, 0, pier + 0.12, 0.13, d + 0.08);
    m.box(trim, x, spring - 0.06, 0, pier + 0.2, 0.16, d + 0.16);
  }
  const arc = range(13, (i) => [
    r * cos((PI * i) / 12),
    spring + point * r * (1 - Math.pow(1 - sin((PI * i) / 12), 0.69)),
  ]);
  for (let i = 1; i < arc.length; i++) {
    const [x, y] = arc[i - 1],
      [u, v] = arc[i];
    m.section(paint, 0, d, [
      [x, y],
      [u, v],
      [u, h],
      [x, h],
    ]);
  }
  for (const s of [-1, 1]) m.box(paint, (s * (width - pier)) / 2, spring, 0, pier, h - spring, d);
}

// A shallow stone casing and a lancet of lit glass or recessed dark wood.
export function lancet(m, x, y, z, w, h, fill = lit) {
  function panel(at, width, height, paint) {
    const shoulder = y + height - width * 0.56;
    m.section(paint, at, 0.052, [
      [x - width / 2, y],
      [x + width / 2, y],
      [x + width / 2, shoulder],
      [x + 0.32 * width, shoulder + 0.31 * width],
      [x, y + height],
      [x - 0.32 * width, shoulder + 0.31 * width],
      [x - width / 2, shoulder],
    ]);
  }
  panel(z, w + 0.24, h + 0.18, foot);
  panel(z + 0.046, w, h, slate);
  panel(z + 0.083, w * 0.68, h - 0.17, fill);
  if (w > 0.52) m.box(slate, x, y, z + 0.12, 0.052, h - 0.14, 0.04);
  m.box(trim, x, y - 0.075, z + 0.035, w + 0.34, 0.12, 0.24);
}

function spire(m, t, y, r, h, flag = true, n = 4) {
  const spike = m.group(0, y, 0);
  const tier = (paint, lo, hi, w, top) =>
    n === 4
      ? spike.box(paint, 0, lo, 0, 2 * w, hi - lo, 2 * w, 2 * top, 2 * top)
      : spike.lathe(paint, 0, lo, 0, w, hi - lo, top, n);
  tier(t.rim, -0.18, -0.06, r * 0.93, r);
  tier(gold, -0.06, 0.075, r, r);
  tier(t.roof, 0.075, h * 0.22, r, r * 0.65);
  tier(t.roof, h * 0.22, h, r * 0.65, 0.027);
  tier(gold, h * 0.86, h + 0.15, r * 0.125, 0);
  spike.lathe(gold, 0, h, 0, 0.17, 0.28, 0.16, 6);
  spike.lathe(lit, 0, h + 0.28, 0, 0.16, 0.25, 0, 6);
  if (flag) pennant(spike, h + 0.17, t.flag, Math.min(2.3, r * 0.95));
}

export function turret(m, t, h = 8, r = 1.65, flag = true, roof = true) {
  const sq = r * Math.SQRT2;
  m.lathe(foot, 0, -0.1, 0, r * 1.15, 0.58, r, 8);
  m.lathe(stone, 0, 0.45, 0, r, h - 0.4, r * 0.94, 8);
  m.lathe(trim, 0, h - 0.33, 0, r * 0.985, 0.42, r * 1.15, 8);
  m.lathe(foot, 0, h + 0.09, 0, r * 1.15, 0.2, r * 1.15, 8);
  m.lathe(trim, 0, h + 0.29, 0, r * 1.15, 1.07, r * 1.15, 8);
  for (let i = 0; i < 8; i++) {
    const wall = m.group(0, 0, 0, i * 45);
    if (i % 2 === 0) lancet(wall, 0, h * 0.47, r * 0.88, 0.35, Math.min(h * 0.27, 1.82));
    wall.box(slate, 0, h + 0.62, r * 1.06, 0.18, 0.51, 0.04);
  }
  if (roof) spire(m, t, h + 1.45, r * 1.37, sq * 1.94, flag, 8);
  else {
    m.lathe(foot, 0, h + 1.36, 0, r * 1.04, 0.05);
    for (let i = 0; i < 8; i++)
      m.group(0, 0, 0, i * 45).box(trim, 0, h + 1.36, r * 0.91, r * 0.47, 0.59, r * 0.38);
    if (flag) pennant(m, h + 1.36, t.flag, 2.48);
  }
}

function arcade(m, width, h, thick, paint = stone) {
  for (const dir of [0, 90, 180, 270]) {
    const d = m.group(0, 0, 0, dir);
    vault(d.group(0, 0, (width - thick) / 2), width, h, thick, paint, 1.21);
  }
}

export function belfry(m, t) {
  const height = 4.1;
  m.box(stone, 0, 0, 0, 4, height, 4);
  m.box(foot, 0, 0, 0, 4.3, 0.32, 4.3);
  m.box(trim, 0, height - 0.38, 0, 4.38, 0.4, 4.38);
  for (const rot of [0, 90, -90, 180])
    lancet(m.group(0, 0, 0, rot), 0, 0.67, 2.01, 0.87, 2.53, rot ? '944355' : '874157');
  const a = m.group(0, height, 0);
  arcade(a, 4, 5.45, 0.496);
  a.box(foot, 0, 5.44, 0, 4.26, 0.31, 4.26);
  a.box(trim, 0, 5.75, 0, 4.61, 0.36, 4.61);
  a.lathe(bronze, 0, 3.64, 0, 0.09, 1.76);
  a.lathe(gold, 0, 2.75, 0, 0.64, 1, 0.39, 10);
  a.lathe(gold, 0, 2.55, 0, 0.83, 0.26, 0.6, 10);
  a.lathe(bronze, 0, 2.29, 0, 0.2, 0.38);
  spire(a, t, 6.2, 2.7, 5.32);
}

// The great hall has a hipped roof and a central ridge.
export function hall(m, t, h = 5, w = 5, d = 6) {
  m.box(stone, 0, 0, 0, w, h, d);
  m.box(foot, 0, 0, 0, w + 0.27, 0.42, d + 0.27);
  m.box(trim, 0, h - 0.36, 0, w + 0.25, 0.4, d + 0.25);
  m.box(t.rim, 0, h, 0, w + 0.65, 0.18, d + 0.65);
  m.box(t.roof, 0, h + 0.18, 0, w + 0.65, w * 0.54, d + 0.65, 0.15, d * 0.57);
  m.box(gold, 0, h + 0.18 + w * 0.54, 0, 0.19, 0.14, d * 0.6);
  for (const sign of [-1, 1]) {
    const side = m.group(0, 0, 0, 90 * sign);
    for (const x of [-0.31, 0, 0.31]) lancet(side, x * d, h * 0.35, w / 2, 0.51, h * 0.39);
    lancet(m, w * 0.32 * sign, h * 0.39, d / 2, 0.39, h * 0.35);
  }
  lancet(m, 0, 0.15, d / 2, 1.25, h * 0.61, '9d4843');
}

// Stairs rise backwards to meet the front edge of the upper terrace.
export function stair(m, x, z, top, base, depth, w) {
  const n = Math.ceil((top - base) / 0.256),
    tread = depth / n;
  for (let i = 0; i < n; i++) {
    const y = base + ((top - base) * (n - i)) / n;
    m.box(stone, x, base - 0.1, z + tread * (i + 0.5), w, y - base + 0.1, tread + 0.001);
  }
}

// A curtain wall and four round turrets enclose the keep. The portcullis
// opens onto the centre line of a viaduct running down the local Z axis.
export function curtain(m, w, h, gate = false) {
  if (gate) {
    const side = (w - 3.2) / 2;
    vault(m, 3.2, h, 0.81, stone, 1.1);
    for (const s of [-1, 1]) m.box(stone, s * (1.6 + side / 2), 0, 0, side, h, 0.81);
  } else m.box(stone, 0, 0, 0, w, h, 0.8);
  m.box(foot, 0, h - 0.42, 0, w, 0.33, 0.98);
  m.box(trim, 0, h - 0.1, 0, w, 0.14, 1.06);
  const count = Math.round(w / 1.06);
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5);
    m.box(trim, x, h, 0, 0.61, 0.59, 0.83);
    if (!gate || Math.abs(x) > 2) m.box(slate, x, h - 1.49, 0.404, 0.115, 0.62, 0.045);
  }
}

export function bluff(m, t, rand, r, h, d, plants = 0, cut = Infinity) {
  const n = 11;
  const rim = range(n, (i) => {
    const phase = (i * 2 * PI) / n;
    return [r * cos(phase) * rand(0.85, 1.05), h, d * sin(phase) * rand(0.84, 1.09)];
  });
  const col = t.rock ?? '565075';
  const green = t.snow ? 'e4faff' : (t.moss ?? '437979');
  const bottom = rim.map(([x, , z]) => [x * rand(1.25, 1.8), -0.62, z * rand(1.25, 1.82)]);
  const middle = rim.map(([x, , z]) => [x * rand(1.1, 1.36), h * rand(0.28, 0.81), z * rand(1.1, 1.3)]);
  for (const ring of [rim, middle, bottom]) for (const p of ring) p[2] = Math.min(p[2], cut);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const edge = (a, b, paint) => {
      m.face(tint(paint, rand(0.78, 1.12)), a[i], a[j], b[i]);
      m.face(tint(paint, rand(0.78, 1.12)), b[i], b[j], a[j]);
    };
    edge(bottom, middle, col);
    edge(middle, rim, i % 3 ? col : green);
    m.face(green, rim[i], rim[j], [0, h, 0]);
  }
  for (let i = 0; i < plants; i++) {
    const theta = i * 2.4;
    t.saplings.push([
      ...m.at(r * 0.62 * cos(theta), h, d * 0.58 * sin(theta)),
      rand(1.8, 4.4) * m.scale,
      rand() < 0.85 ? t.tree : t.leaf,
      t.snow,
    ]);
  }
}
export function beacon(m, t) {
  // A tapering lighthouse with alternating stone courses and an open lantern.
  const bands = [0, 0.54, 2.8, 3.9, 6.42, 7.5, 9.2];
  const width = (y) => 2.36 - 0.094 * y;
  for (let i = 1; i < bands.length; i++) {
    const a = bands[i - 1],
      b = bands[i];
    m.lathe([null, foot, stone, 'dfb692', stone, 'dfb692', stone][i], 0, a, 0, width(a), b - a, width(b), 10);
  }
  for (let i = 0; i < 5; i++) {
    const wall = m.group(0, 0, 0, i * 72);
    lancet(wall, 0, 0.45, 2.14, 0.67, 1.88, '844243');
    lancet(wall, 0, 4.75, 1.8, 0.29, 1.14);
  }
  m.lathe(foot, 0, 9.2, 0, 1.54, 0.53, 2.26, 10);
  m.lathe(trim, 0, 9.73, 0, 2.3, 0.25, 2.3, 10);
  for (let i = 0; i < 10; i++) {
    const b = m.group(0, 0, 0, i * 36);
    b.lathe(t.rim, 0, 9.98, 1.86, 0.06, 0.65);
    b.box(bronze, 0, 10.6, 1.77, 1.2, 0.079, 0.08);
  }
  m.lathe(t.rim, 0, 9.98, 0, 1.4, 0.41);
  m.lathe(lit, 0, 10.39, 0, 1.2, 2.06);
  for (let i = 0; i < 8; i++) m.group(0, 0, 0, i * 45).lathe(bronze, 0, 10.39, 1.28, 0.092, 2.06);
  spire(m, t, 12.48, 1.86, 2.05, false, 8);
}

export function windmill(m, t) {
  m.lathe(stone, 0, 0, 0, 2.4, 7.95, 1.77, 10);
  m.lathe(foot, 0, 0, 0, 2.54, 0.41, 2.39, 10);
  m.lathe(foot, 0, 7.52, 0, 1.79, 0.45, 2.22, 10);
  spire(m, t, 8.05, 2.37, 3.44, true, 10);
  lancet(m, 0, 0.12, 2.19, 0.85, 2.4, '834248');
  for (const dir of [-72, 72]) lancet(m.group(0, 0, 0, dir), 0, 3.8, 1.94, 0.49, 1.4);
  const blades = m.group(0, 7.12, 2.63);
  blades.beam(bronze, [0, 0, -1.56], [0, 0, 0.37], 0.32);
  blades.beam(gold, [0, 0, 0.36], [0, 0, 0.55], 0.22);
  for (let i = 0; i < 4; i++) {
    const a = i * PI * 0.5 + rad(28),
      p = (r, w, z = 0.025) => [cos(a) * r - sin(a) * w, sin(a) * r + cos(a) * w, z];
    blades.beam(bronze, p(0, 0, 0), p(5.49, 0, 0), 0.116, 0.077);
    blades.face(trim, p(1.32, 0), p(5.39, 0), p(5.39, 1.04), p(1.32, 0.48));
    for (let j = 0; j < 6; j++)
      blades.beam(gold, p(1.32 + 0.814 * j, 0, 0.06), p(1.32 + 0.814 * j, 0.5 + j * 0.11, 0.06), 0.037);
  }
}

export function skiff(m, t, canvas = 'ffebbf') {
  const levels = [
    [-0.15, 1.66, 0.44],
    [0.39, 2.27, 0.74],
    [0.55, 2.39, 0.78],
    [0.68, 2.41, 0.8],
  ];
  const rings = levels.map(([y, l, w]) => [
    [-w * 0.7, y, -l],
    [-w, y, 0.26 * l],
    [0, y + 0.33, l],
    [w, y, 0.26 * l],
    [w * 0.7, y, -l],
  ]);
  for (let i = 1; i < 4; i++) m.loft([null, '844237', 'ec9662', '6c323e'][i], rings[i - 1], rings[i], false);
  m.face(bronze, ...rings[3]);
  m.lathe(bronze, 0, 0.66, 0, 0.077, 4.28, 0.044, 6);
  m.face({ rgb: canvas, emission: 0.29 }, [0, 4.7, 0], [0, 1, 0], [0.37, 1.08, -1.96]);
  m.face({ rgb: trim, emission: 0.27 }, [0, 4.66, 0.15], [0, 1.2, 0.14], [0, 1.36, 2.08]);
  pennant(m.group(0, 0, 0, 0, 0.42), 4.67, t.flag, 1.5);
}
