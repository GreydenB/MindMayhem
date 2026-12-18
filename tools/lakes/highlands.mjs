// The dashboard has its own shoreline. All elevations are measured from the lake.
import { PI, cos, sin, range, tint } from './mesh.mjs';
import { bluff, curtain, hall, turret, vault, belfry, skiff, stair } from './architecture.mjs';

const limestone = 'ffddbd',
  masonry = 'ac8893',
  windowLight = { rgb: 'ffca77', emission: 1 };
const rock = ['514678', '474673', '5f557f', '474274', '55456b', '433866', '776089'];

// A continuous crown for the fort, with long fractured faces and a wider
// talus apron below. The breaks in the cliff follow the edge of the summit.
function escarpment(m, t, rand, h, outline) {
  let upper = outline.map(([x, z]) => [x, h, z]);
  m.face(t.moss, ...upper);
  for (const [level, spread] of [
    [0.95, 1.015],
    [0.49, 1.08],
    [0.19, 1.24],
    [0, 1.55],
  ]) {
    const lower = outline.map(([x, z]) => {
      const radius = spread + (level > 0.9 ? 0 : rand(-0.07, 0.1));
      return [x * radius, level === 0 ? -0.6 : h * (level + rand(-0.043, 0.043)), z * radius];
    });
    for (let i = 0; i < upper.length; i++) {
      const j = (i + 1) % upper.length;
      const shade = level > 0.9 ? t.moss : rock[i % rock.length];
      const a = upper[i],
        b = upper[j],
        c = lower[j],
        d = lower[i];
      m.face(tint(shade, rand(0.81, 1.09)), a, b, d);
      m.face(tint(shade, rand(0.79, 1.16)), d, c, b);
    }
    upper = lower;
  }
}

// Separate vertical spurs break up the sheer drop at the base of the cliff.
function spur(m, t, rand, x, z, r, y, depth, trees = 0) {
  const ring = range(7, (i) => {
    const a = (i * 2 * PI) / 7;
    return [r * cos(a), depth * sin(a)];
  });
  escarpment(m.group(x, 0, z), t, rand, y, ring);
  for (let i = 0; i < trees; i++) {
    const angle = i * 2.4;
    t.saplings.push([
      ...m.at(x + r * 0.66 * cos(angle), y, z + depth * 0.65 * sin(angle)),
      rand(0.94, 2.83),
      t.tree,
      false,
    ]);
  }
}

function citadel(m, t) {
  // West-facing gate, a high central keep and a lower ward facing the lake.
  m.box(masonry, 0, -0.4, 0, 14.9, 0.4, 13.5);
  m.box(limestone, 0, -0.08, 0, 15, 0.17, 13.6);
  for (const s of [-1, 1]) {
    curtain(m.group(0, 0, 5.8 * s, s > 0 ? 0 : 180), 13, 3.66, s === 1);
    curtain(m.group(6.5 * s, 0, 0, s * 90), 11.6, 3.66);
  }
  hall(m.group(0, 0, 0.34), t, 9.7, 5.94, 5.32);
  // Vary both the stagger and height of the spires against the distant ridge.
  for (const [x, z, h, r, flag, roof] of [
    [-6.35, 5.7, 6.1, 1.25, false, false],
    [6.35, 5.7, 9.54, 1.24, false, true],
    [-6.35, -5.7, 6.32, 1.25, false, true],
    [6.35, -5.7, 12.47, 1.49, true, true],
    [-0.72, -4.03, 18.1, 1.94, true, true],
    [-3.96, 2, 10.55, 1.29, false, true],
    [3.84, 0.44, 8.1, 1.16, false, true],
  ])
    turret(m.group(x, 0, z), t, h, r, flag, roof);
}

// Cold spring emerging under a stone arch in the rock. Each ribbon follows
// the same gravity curve, maintaining contact with the lip and the splash pool.
function cascade(m, rand) {
  const frost = { rgb: 'bbf6fe', emission: 0.8 };
  const water = ['527cc8', '68b2eb', 'ace8f7', '70c7f2', '4389ca'];
  const lip = 13.6;
  const source = m.group(0, lip, 5.84);
  source.box('473856', 0, -0.29, -0.68, 2.17, 0.28, 1.75);
  source.box('201e46', 0, 0, -0.3, 1.68, 1.59, 0.24);
  vault(source, 1.92, 1.83, 0.47, '8581a0');
  const edge = [-0.69, -0.52, -0.28, -0.09, 0.44, 0.69];
  const pos = (x, p) => [
    x * (1 + p * p * 0.43) + p * 0.072 * sin(x * 5 + p * 33),
    lip + 0.11 - 13.79 * p * p,
    5.68 + p * (3.96 + sin(x * 8) * 0.23),
  ];
  for (let i = 1; i < edge.length; i++) {
    for (let k = 0; k < 16; k++) {
      const p = k / 16,
        q = (k + 1) / 16;
      const stripe = { rgb: water[i - 1], emission: 0.64 + 0.15 * sin(i * 7 + k * 2) + 0.2 * p * p };
      m.face(stripe, pos(edge[i - 1], p), pos(edge[i], p), pos(edge[i], q), pos(edge[i - 1], q));
    }
  }
  // Slivers of white water break off in front of the falling stream.
  for (let i = 0; i < 24; i++) {
    const x = 0.74 * sin(4 * i),
      p = 0.22 + (0.75 * (i % 11)) / 11;
    const [a, b, z] = pos(x, p);
    const h = 0.16 + 0.18 * (i % 4);
    m.face(frost, [a, b + h, z + 0.31], [a - 0.062, b, z + 0.28], [a + 0.04, b - 0.33 * h, z + 0.33]);
  }
  // The foam and ripples lie on the same horizontal water plane.
  for (let i = 0; i < 25; i++) {
    const x = rand(-0.99, 0.99),
      z = rand(9.08, 9.87),
      r = rand(0.18, 0.55);
    m.lathe(frost, x, -0.11, z, r, r * 1.29, r * 0.25, 6);
  }
  for (let i = 0; i < 3; i++) {
    const r = 1.35 + i * 0.46;
    const ring = (a, w) => [cos(a) * w, 0.034, 9.51 + sin(a) * w * 0.52];
    for (let j = 0; j < 16; j++) {
      if (rand() < 0.38) continue;
      const a = (j * PI) / 8,
        b = a + PI / 8;
      m.face(
        { rgb: '92eaff', emission: 0.58 - i * 0.14 },
        ring(a, r),
        ring(a, r + 0.1),
        ring(b, r + 0.1),
        ring(b, r),
      );
    }
  }
}

function highKeep(m, t, rand) {
  const height = 16.72;
  const crag = m.group(-41.3, 0, -11.4);
  escarpment(crag, t, rand, height, [
    [-5.38, -3.5],
    [-2.25, -5.92],
    [2.8, -5.3],
    [5.07, -4.09],
    [5.79, -0.8],
    [5.2, 2.93],
    [3.39, 4.54],
    [1.14, 5.24],
    [-2.88, 5.32],
    [-4.71, 4.42],
    [-5.93, 1.69],
  ]);
  cascade(crag.group(-1.32, 0, 0), rand);
  // Orthographic scale puts the turrets on the far side of the cliff.
  // On narrow displays the central card leaves only 6% of each bank visible.
  const scale = t.narrow ? 0.282 : 0.505;
  const summitX = t.narrow ? -1.43 : 0.34;
  const summit = crag.group(summitX, height, -0.3, -65, scale);
  citadel(summit, t);
  if (t.narrow)
    for (const [x, z, h] of [
      [3.42, 1.87, 2.07],
      [4.36, 1.83, 1.36],
      [3.93, -2.3, 1.62],
    ])
      t.saplings.push([...crag.at(x, height, z), h, t.tree, false]);
  // Across the ravine to a high pass beyond the left edge of the view.
  const way = crag
    .group(summitX, height, -0.3, -65, 0.505)
    .group(0, 0, (6.8 * scale) / 0.505);
  for (let i = 0; i < 3; i++) {
    const span = way.group(0, -33.45, 4 + i * 8, 90);
    vault(span, 8, 33.45, 2.25, masonry, 1.6);
    span.box(limestone, 0, 33.29, 0, 8, 0.22, 2.45);
    for (const s of [-1, 1]) span.box(limestone, 0, 33.5, s * 1.12, 8, 0.58, 0.25);
  }
  spur(m, t, rand, -54.6, -5.1, 2.93, height, 4.34, 3);
  for (const args of [
    [-46.9, -13.4, 2.2, 14.64, 3.15, 4],
    [-36, -12.3, 2.93, 14.2, 3.75, 4],
    [-34.1, -9.25, 2.47, 11.9, 2.9, 3],
    [-36.9, -7.14, 1.81, 9.24, 2.79, 2],
    [-32.7, -8.35, 1.7, 7.31, 2.7, 3],
    [-30.4, -10.62, 2.62, 5.8, 2.87, 4],
    [-39.53, -5.86, 1.72, 12.64, 2.05, 2],
    [-40.19, -4.1, 1.13, 8.87, 1.94, 2],
    [-45.69, -5.53, 2.25, 10.17, 2.12, 4],
    [-47.9, -3.42, 2.2, 7.07, 2.62, 4],
    [-44.47, -3.4, 1.0, 5.45, 1.4, 1],
    [-45.36, -2.83, 1.31, 3.7, 2, 3],
    [-35.2, -3.53, 2.62, 4.02, 3.7, 6],
    [-32.4, -3.56, 1.49, 2.82, 2.3, 3],
  ])
    spur(m, t, rand, ...args);
}

const tiles = ['b3444f', 'ed704d', '63436a', 'a55768', 'ce5252'];
function cottage(m, w, d, h, roof) {
  const stucco = roof % 2 ? 'ffdcb9' : 'ffc499';
  const wall = h * 0.61,
    peak = h - wall;
  m.box(stucco, 0, 0, 0, w, wall, d);
  m.section(stucco, 0, d, [
    [-w / 2, wall],
    [w / 2, wall],
    [0, h],
  ]);
  m.box('865672', 0, 0, 0, w + 0.06, 0.13, d + 0.06);
  m.box('5c3b55', 0, 0.045, d / 2, 0.42, 0.78, 0.07);
  for (const s of [-1, 1]) {
    const x = (w * 0.5 + 0.16) * s,
      y = wall - 0.13;
    m.section(tiles[roof], 0, d + 0.3, [
      [x, y],
      [0, h],
      [0, h + 0.16],
      [x, y + 0.16],
    ]);
    m.box(windowLight, s * w * 0.31, wall * 0.36, d / 2, 0.28, 0.42, 0.053);
    for (const f of [-0.26, 0.13]) m.box(windowLight, (s * w) / 2, wall * 0.41, d * f, 0.043, 0.41, 0.3);
  }
  m.box(windowLight, 0, wall + 0.02, d / 2, 0.25, peak * 0.32, 0.045);
  if (h > 3.36) {
    m.box('734259', 0, wall * 0.83, 0, w + 0.13, 0.11, d + 0.13);
    m.box('734259', 0, wall + 0.012, d / 2, 0.06, peak * 0.31, 0.085);
  }
  m.box(masonry, w * 0.29, h - peak * 0.62, -d * 0.2, 0.27, peak * 0.7, 0.29);
  m.box('674563', w * 0.29, h + 0.08 * peak, -d * 0.2, 0.37, 0.082, 0.39);
}

function port(m, t, rand) {
  const quay = t.narrow ? m.group(40.58, 0, -10.5, -21, 0.8) : m.group(41.43, 0, -8, -21);
  // Each shelf shares its top elevation with the buildings, lanes and stairs.
  const tiers = [
    {
      y: 6.35,
      z: -5.6,
      depth: 5.6,
      start: -5.71,
      homes: [
        [-3.56, 2.34, 2.4, 3.56, 2],
        [2.93, 2.47, 2.4, 3.39, 3],
        [5.85, 2.26, 2.9, 3.14, 0],
      ],
    },
    {
      y: 3.84,
      z: -0.27,
      depth: 5.06,
      start: -6.41,
      homes: [
        [-4.61, 2.33, 2.62, 3.57, 4],
        [-1.86, 1.84, 1.93, 2.86, 1],
        [1.86, 1.87, 2.6, 3.85, 2],
        [4.66, 2.39, 2.56, 3.26, 0],
        [7.48, 2.05, 2.24, 4.02, 1],
      ],
    },
    {
      y: 1.23,
      z: 5.16,
      depth: 5.8,
      start: -4.85,
      homes: [
        [-3.05, 2.26, 2.54, 3.32, 2],
        [0.02, 2.24, 2.87, 2.91, 0],
        [4.96, 2.56, 2.52, 3.77, 1],
        [7.91, 2.18, 2.5, 3.04, 2],
      ],
    },
  ];
  for (const { y, z, depth, start, homes } of tiers) {
    const mid = (start + 11) / 2,
      w = 11 - start;
    quay.box('7a637c', mid, -0.65, z, w, y + 0.56, depth);
    quay.box('ce9f87', mid, y - 0.09, z, w + 0.08, 0.095, depth + 0.03);
    for (const [x, width, d, h, roof] of homes) {
      cottage(
        quay.group(x, y, z - 0.34 + rand(-0.21, 0.21), rand(-6, 6) + ([3, 1].includes(roof) ? 90 : 0)),
        width,
        d,
        h,
        roof,
      );
    }
  }
  const church = quay.group(-0.38, 6.35, -5.97, 0, 0.586);
  belfry(church, { ...t, roof: 'ba4849' });
  stair(quay, 0, -2.8, 6.35, 3.84, 3.99, 1.2);
  stair(quay, 2.48, 2.26, 3.84, 1.23, 4.04, 1.16);
  stair(quay, -1.62, 8.06, 1.23, 0.44, 1.32, 1.45);
  for (const x of [-1.62, 5.2]) {
    const z = x < 0 ? 9.38 : 8.06;
    const pier = quay.group(x, 0, z);
    pier.box('995055', 0, 0.24, 1.87, 1.65, 0.2, 3.74);
    if (x > 0) stair(pier, 0, 0, 1.23, 0.44, 1.33, 1.46);
    for (const side of [-1, 1])
      for (const end of [0.22, 1.89, 3.61]) {
        pier.lathe('703951', side * 0.74, -0.34, end, 0.105, 1.08);
      }
    skiff(pier.group(x < 0 ? -1.66 : 1.67, 0, 2.5, 174, 0.72), t);
  }
  for (const x of [-4.48, 1.28, 4.06, 8.65]) {
    quay.lathe('412847', x, 1.23, 7.58, 0.053, 0.89);
    quay.box(windowLight, x, 2.1, 7.58, 0.236, 0.36, 0.236);
    quay.box('a44939', x, 2.46, 7.58, 0.35, 0.18, 0.35, 0, 0);
  }
  for (const [x, z, r, h, d, n] of [
    [-6.2, -6.78, 2.8, 5.53, 3.29, 5],
    [-7, -1.2, 2.25, 3.2, 3.13, 5],
    [-5.18, 4.55, 1.8, 1.05, 2.41, 3],
    [-9.71, -0.64, 1.86, 2.13, 2.73, 3],
    [-3, -10.73, 4.7, 6.71, 2.79, 8],
    [4.65, -10.32, 4.86, 7.9, 2.16, 7],
    [10.41, -4.6, 3.92, 6.25, 4.06, 7],
  ])
    bluff(quay.group(x, 0, z), t, rand, r, h, d, n);
}

export function highlands(m, t, rand) {
  highKeep(m, t, rand);
  port(m, t, rand);
  for (const [x, z, r, h, d, n] of [
    [-27, -15.78, 4.27, 3.03, 3.84, 7],
    [-23.36, -14.04, 2.63, 1.26, 2.04, 3],
    [-18.17, -15.1, 1.67, 0.58, 1.25, 0],
    [-27.2, -8.05, 2.03, 1.58, 2.46, 2],
    [-38, -2.5, 2.7, 2.1, 3.45, 3],
    [-31.38, 1.36, 2.6, 1.14, 2.5, 1],
    [25.4, -14.6, 4.77, 2.4, 3.7, 5],
    [29.3, -17.64, 4.76, 4.85, 5.33, 9],
    [18.6, -15.4, 2.06, 0.85, 1.62, 2],
    [14.15, -14.86, 1.08, 0.43, 0.65, 0],
    [27.29, -10.52, 1.5, 0.63, 1.5, 1],
    [30.58, -5.8, 1.61, 0.49, 1.12, 0],
    [47.18, 10.6, 4.2, 2.5, 4.36, 4],
    [45.62, 17.38, 4.9, 3.87, 6.48, 6],
    [39.48, 21.6, 3.03, 1.72, 4.4, 5],
    [47, 25.4, 8.7, 5.76, 6.17, 9],
    [36.29, 28.65, 4.4, 3.49, 3.17, 6],
    [44.1, 34.4, 8.69, 6.4, 6.75, 8],
    [-47.58, 12.4, 4.42, 3.3, 6.21, 6],
    [-43.8, 19.9, 5.43, 4.17, 6.17, 6],
    [-47, 31.7, 7.56, 7.23, 8.4, 6],
    [-36.46, 29.78, 4.09, 3.46, 5.11, 5],
  ])
    bluff(m.group(x, 0, z), t, rand, r, h, d, n);
}
