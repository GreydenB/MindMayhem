import { PI, cos, sin, range, tint, mix, clamp } from './mesh.mjs';
import { pine, vault, skiff } from './architecture.mjs';
import { cottage, landmark } from './town.mjs';

// Low, overlapping ridges. The broad crests leave sky for the sun above
// the town. A snowy range has a separate strip of illuminated upper slopes.
function ranges(m, t, rand) {
  for (let i = 0; i < 3; i++) {
    let x = -68;
    const z = -45 + 6 * i;
    const ridge = [];
    const snow = t.snow && i === 0;
    const haze = [0.39, 0.3, 0.22][i];
    const color = t.ridge[i];
    while (x < 70) {
      const h =
        (i === 0 ? rand(3.74, snow ? 12.9 : 8.45) : rand(1.96, 5.9)) *
        (1 - 0.55 * clamp(1 - Math.abs(x - t.sun[0]) / 13));
      const step = rand(18, 29);
      const peak = x + rand(0.28, 0.64) * step;
      ridge.push([x, h * 0.36], [peak, h], [peak + step * rand(0.09, 0.23), h * rand(0.62, 0.93)]);
      x += step;
    }
    const rows = ridge.map(([x, h]) => {
      const depth = z + rand(-0.65, 0.6);
      return [
        [x, h, depth],
        [x + rand(-1.5, 1.7), h * rand(0.56, 0.86), depth + 1.81],
        [x + rand(-3, 3), h * 0.15, z + 4.7],
        [x, -1, z + 6.7],
      ];
    });
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1],
        b = rows[j];
      for (let k = 0; k < 3; k++) {
        const paint = snow && k === 0 && Math.max(a[0][1], b[0][1]) > 4.1 ? 'ffe1ea' : color;
        const mat = { rgb: tint(paint, rand(0.95, 1.04)), haze };
        m.face(mat, a[k], b[k], b[k + 1], a[k + 1]);
      }
    }
  }
}

function crown(m, mat, x, y, z, r) {
  const at = m.group(x, y, z, x * 54, r);
  const ring = (y, r, phase) =>
    range(7, (i) => [cos(phase + (i * 2 * PI) / 7) * r, y, sin(phase + (i * 2 * PI) / 7) * r * 0.93]);
  const base = ring(-0.65, 0.6, 0.2),
    waist = ring(0.05, 1, 0),
    top = ring(0.73, 0.48, 0.39);
  at.loft(mat, base, waist, false);
  at.loft(mat, waist, top, false);
  at.face(mat, ...top);
  at.face(mat, ...base);
}
function oak(m, t, h) {
  const a = m.group(0, 0, 0, 0, h / 6);
  a.lathe('5e3936', 0, -0.07, 0, 0.38, 3.97, 0.18, 6);
  for (const [x, y, z, r] of [
    [1.38, 3.89, 0.5, 1.67],
    [-1.22, 4.21, -0.42, 1.7],
    [0, 4.14, 1.25, 1.21],
    [0.16, 5.17, 0, 1.91],
  ]) {
    a.beam('694032', [0, 2, 0], [x, y, z], 0.22, 0.13);
    crown(a, tint(t.leaf, y * 0.22), x, y, z, r);
  }
}

// A belt of hills with small groups of roofs and firs for the far bank.
// These deliberately have a smaller scale than the two closer districts.
function foothills(m, t, rand) {
  const grass = t.snow ? 'c3d9ee' : mix(t.grass, t.ridge[2], 0.43);
  let last;
  for (let i = -13; i <= 13; i++) {
    const x = i * 4.4;
    const top = [x, rand(0.66, 2.26), -26.3];
    const row = [
      [x, rand(1.85, 4.4), -31],
      top,
      [x, 0.48, -24.6],
      [x, 0.48, -22.12],
      [x, -0.32, rand(-21.89, -19.1)],
    ];
    if (last)
      for (let j = 0; j < 4; j++)
        m.face({ rgb: tint(grass, rand(0.84, 1.12)), haze: 0.16 }, last[j], row[j], row[j + 1], last[j + 1]);
    last = row;
    for (let k = 0; k < 11; k++) {
      const h = rand(1.45, 4.11);
      m.lathe(
        { rgb: tint(t.tree, rand(0.75, 1.31)), haze: 0.2 },
        x + rand(-2.2, 2.2),
        0.55,
        rand(-29, -26.1),
        h * 0.2,
        h,
        0,
        4,
      );
    }
  }
  // Small parishes sit on the flat strip above the waterline, between groves.
  const parishes = [rand(-18, -11), rand(-4, 1), rand(8, 15)];
  for (const [n, centre] of parishes.entries()) {
    const count = Math.floor(rand(3, 6));
    for (let k = 0; k < count; k++) {
      const x = centre + (k - (count - 1) / 2) * 1.33;
      const a = m.group(x, 0.48, rand(-23.72, -22.96), rand(-27, 32));
      const wall = { rgb: mix('efbf90', t.ridge[2], 0.32), haze: 0.29 };
      const tiles = { rgb: t.snow ? 'dbe9f5' : mix(t.roof, t.ridge[2], 0.4), haze: 0.28 };
      const h = rand(0.68, 1.23);
      a.box(wall, 0, 0, 0, 1.09, h, 0.89);
      a.box(tiles, 0, h, 0, 1.18, 0.49, 1.03, 0.86, 0);
      a.box({ rgb: t.night ? 'ffcc68' : '624e4c', haze: 0.17 }, 0, 0.22, 0.46, 0.16, 0.34, 0.04);
      if (k === 1 && n !== 1) {
        const tower = a.group(-0.14, 0, -0.61);
        const height = rand(2.05, 3.64);
        tower.box(wall, 0, 0, 0, 0.68, height, 0.75);
        tower.box(tiles, 0, height, 0, 0.84, 0.99, 0.87, 0, 0);
      }
    }
  }
  for (let i = 0; i < 60; i++) {
    const x = rand(-22, 22);
    if (parishes.some((c) => Math.abs(x - c) < 3.34)) continue;
    const h = rand(0.65, 2.21);
    m.lathe({ rgb: t.tree, haze: 0.27 }, x, 0.45, rand(-24.4, -22.16), h * 0.23, h, 0, 5);
  }
}

// A long cross-section goes from the submerged rocks through the road
// to the high ground behind town. Adjacent strips share every vertex.
function shoreline(m, t, rand, s, kind, bridge) {
  const stone = t.snow ? '8797b9' : mix('755761', t.ridge[2], 0.36);
  const turf = t.snow ? 'ecf5ff' : t.grass;
  const lane = t.snow ? 'b8cee2' : 'e5b982';
  const ridge = kind === 'castle' || kind === 'beacon' ? 4.65 : rand(2.94, 3.91);
  const dock = s === t.pier ? rand(29.28, 33.1) : rand(25, 29.95);
  const point = rand(26.45, kind === 'watch' || kind === 'market' ? 28 : 30.71);
  const bend = rand(-2.76, 1.84),
    bank = bridge ? rand(22.36, 25.36) : rand(21.48, 27.81);
  const turn = bridge ? 39 : rand(34.7, 39),
    end = bridge ? 27.68 : rand(34.6, 37.5);
  const near = bridge ? rand(30.77, 34.63) : rand(31.42, 35.76);
  // [z, inner shore, elevation, lane centre, lane width]
  const sections = [
    [-43, 38, 0.25, 41, 1.4],
    [-29, 19, 0.5, 36, 1.52],
    [-23, 17, 0.58, 36, 1.52],
    [-21, point - 7, 1.09, 37, 1.5],
    [-18, point - 4, ridge, 38, 1.5],
    [-14, point - 0.55, ridge, 40, 1.4],
    [-10, point + 1.46, ridge, 40, 1.4],
    [-4, point, ridge, 40, 1.7],
    [2, point + 1.2, ridge, 39, 1.85],
    [4, point + 1.4, ridge, 38 + bend * 0.5, 1.76],
    [6.5, dock + 0.4, 2.13, 37 + bend, 1.57],
    [9, dock + 0.2, 1.55, 37 + bend, 1.67],
    [11, dock, 1.55, 37 + 0.75 * bend, 1.7],
    [15, dock - 0.5, 1.55, 38, 1.6],
    ...(bridge
      ? [
          [17, dock + 0.46, 1.55, 39, 1.72],
          [19, dock + 1, 2.14, turn, 1.97],
          [20.2, dock, 2.14, turn, 1.8],
          [32.8, bank, 2.14, end, 1.81],
          [34, bank, 2.14, end, 1.94],
          [36, bank - 0.58, 2.14, end + 0.32, 1.79],
          [39, bank - 0.24, 2.14, 30.48, 1.74],
          [42, bank, 2.14, 32.3, 1.83],
        ]
      : [
          [18, dock + 0.6, 1.55, 38 + (turn - 38) * 0.62, 1.62],
          [20, dock + 1, 1.55, turn, 1.68],
          [22, dock + 1.61, 2.14, turn, 1.74],
          [25, bank + 3, 2.14, turn - 0.43, 1.64],
          [28, bank + 1, 2.14, (turn + end) / 2, 1.58],
          [30, bank, 2.14, end, 1.65],
          [32, bank - 1.1, 2.14, end - 0.38, 1.57],
          [35, bank - 1.6, 2.14, 35, 1.62],
          [38, bank + 0.2, 2.14, 35.63, 1.7],
          [41, bank + 0.42, 2.14, 35.2, 1.7],
        ]),
    [46, bank + 0.1, 2.14, near, 1.64],
    [51, bank - 2, 2.66, near - 1, 1.67],
    [56, bank - 4, 3.01, near - 0.52, 1.68],
    [62, bank - 3, 3.94, 35, 1.75],
    [70, bank - 6, 4.64, 37, 1.78],
    [80, bank - 7, 5.33, 34, 1.74],
    [93, bank - 6, 6.24, 30, 1.66],
  ];
  let prev;
  for (const [z, x, h, road, width] of sections) {
    const cut = bridge && (z === 20.2 || z === 32.8);
    const p = (x, y) => [s * x, cut ? -2.7 : y, z];
    const row = [
      p(x - rand(2, 4.2), -0.49),
      p(x - rand(0.64, 1.59), h * rand(0.16, 0.62)),
      p(x, h * 0.89),
      p(x + 0.93, h),
      p(road - width / 2, h),
      p(road + width / 2, h),
      p(45.5, h),
      p(49, h + rand(0, 0.76)),
      p(55, h + rand(2, 4)),
    ];
    if (prev)
      for (let k = 0; k < row.length - 1; k++) {
        const paint = k === 4 && z > 2 ? lane : k < 2 && (z > -17 || k === 0) ? stone : turf;
        const spread = k === 4 ? 0.017 : 0.071;
        const mat = () => tint(paint, rand(1 - spread, 1 + spread));
        m.face(mat(), prev[k], prev[k + 1], row[k]);
        m.face(mat(), row[k], row[k + 1], prev[k + 1]);
      }
    prev = row;
    if (!cut && z > -23) {
      for (let j = 0; j < 3; j++)
        crown(
          m,
          tint(stone, rand(0.68, 1.23)),
          s * (x - rand(1.15, 2.69)),
          0.19,
          z + rand(-1.2, 1.2),
          rand(0.5, 1.56),
        );
      if (z < 2 || (z > 6 && (!bridge || z < 22 || z > 32))) {
        crown(m, tint(t.tree, 1.39), s * (x + 0.68), h - 0.09, z, rand(0.45, 1));
      }
    }
  }
  if (bridge) {
    // The road resumes at the same height at both abutments.
    const length = Math.hypot(turn - end, 15);
    const axis = m.group(s * turn, 0, 19, (s * Math.atan2(end - turn, 15) * 180) / PI);
    for (let i = 0; i < 4; i++) {
      const a = axis.group(0, -0.52, ((i + 0.5) * length) / 4, 90);
      vault(a, length / 4, 2.35, 2.5, 'cfaa90', 0.79);
      a.box('efcfad', 0, 2.35, 0, length / 4, 0.31, 2.74);
      for (const side of [-1, 1]) a.box('e2bea1', 0, 2.66, side * 1.16, length / 4, 0.41, 0.29);
      if (i === 1 || i === 3) lantern(axis.group(-s * 1.12, 2.52, (length * i) / 4, 0, 0.82));
    }
  }
  return { ridge, point, dock, bank, near };
}

function lantern(m) {
  m.lathe('63313b', 0, 0, 0, 0.101, 1.81, 0.076, 6);
  m.box('674340', 0, 1.76, 0, 0.43, 0.11, 0.43);
  m.box({ rgb: 'ffd169', emission: 1 }, 0, 1.86, 0, 0.3, 0.48, 0.3, 0.41, 0.41);
  m.box('723b37', 0, 2.34, 0, 0.61, 0.31, 0.61, 0.093, 0.093);
}

function landing(m, t, x, s) {
  const a = m.group(s * (x + 1.35), 0, 11.44, -s * 90);
  a.box('ba9585', 0, -0.3, 1.19, 4.93, 1.74, 2.86);
  a.box('e0ba99', 0, 1.44, 1.19, 5.04, 0.11, 2.99);
  for (let j = 0; j < 4; j++) a.box('d8ad8d', 0, 0.74, 2.81 + j * 0.33, 1.69, 0.81 - 0.205 * j, 0.34);
  a.box('914f37', 0, 0.52, 6.76, 1.92, 0.26, 5.31);
  for (const x of [-0.87, 0.87])
    for (const z of [4.31, 6.85, 9.21]) a.lathe('654042', x, -0.36, z, 0.119, 1.46);
  lantern(a.group(2.06, 1.55, 2.25));
  skiff(a.group(-2.23 * s, 0, 7.62, -15 * s, 0.97), t);
}

function district(world, t, rand, s, kind, bridge) {
  // The headland with the pier comes forward around the cove.
  const m = s === t.pier ? world.group(0, 0, 5.6 + (t.seed % 6)) : world;

  const { ridge, point, dock, bank, near } = shoreline(m, t, rand, s, kind, bridge);
  const at = (x, y, z, yaw = 0, scale = 1) => m.group(s * x, y, z, yaw, scale);
  const plant = (x, y, z, h) => pine(m, s * x, y, z, h, tint(t.tree, rand(0.77, 1.27)), t.snow);
  const house = (x, y, z, yaw, scale) => cottage(at(x, y, z, yaw, scale), t, rand);
  // Market square and hilltop landmark. The centre lane meets the front door.
  const angle = -s * rand(13, 26);
  const main = at(kind === 'church' ? 38.39 : 39.52, ridge, -6.84, angle);
  landmark(main, t, kind);
  const [doorX, doorZ] = {
    church: [0, 4.07],
    castle: [0, 3.37],
    market: [0, 3.39],
    watch: [-2.16, 2.86],
    beacon: [0, 1.86],
    mill: [0, 2.03],
  }[kind];
  world.face(
    t.snow ? 'c5d6e5' : 'dfb283',
    main.at(doorX - 1, 0.036, doorZ - 0.14),
    main.at(doorX + 1, 0.036, doorZ - 0.14),
    m.at(s * 39 + 0.93, ridge + 0.015, 2),
    m.at(s * 39 - 0.93, ridge + 0.015, 2),
  );
  // A walled orchard flanks the church steps, with an opening to the lane.
  if (kind === 'church') {
    for (const [x, w] of [
      [35.16, 4.65],
      [43.26, 5.23],
    ]) {
      const wall = at(x, ridge, 3.44);
      wall.box('c89e85', 0, 0, 0, w, 0.84, 0.39);
      wall.box(t.snow ? 'e0f0fc' : 'f5dcb4', 0, 0.84, 0, w + 0.08, 0.13, 0.49);
      for (const sign of [-1, 1]) {
        wall.box('e1b692', (sign * w) / 2, 0, 0, 0.53, 1.13, 0.53);
        wall.box('ffdbac', (sign * w) / 2, 1.13, 0, 0.6, 0.18, 0.6);
      }
    }
  }
  for (let j = 0; j < 15; j++) plant(rand(32, 49), ridge - 0.23, rand(-17.4, -14.56), rand(2.1, 5.75));
  for (let j = 0; j < 7; j++) plant(rand(45.55, 48.38), ridge, rand(-12, 1), rand(2.4, 6));
  if (['beacon', 'mill'].includes(kind)) house(33.8, ridge, -2.71, -s * 16, 0.82);
  else {
    plant(point + 1.65, ridge, -2.5, 3.48);
    plant(point + 2.61, ridge, -1.35, 2.53);
  }
  if (kind === 'market' || rand() < 0.56) house(43.76, ridge, 1.32, -s * rand(17, 43), 0.8);
  else plant(43.63, ridge, 1.48, 4.27);
  lantern(at(40.46, ridge, 1.49));
  if (t.snow || kind === 'watch' || rand() < 0.47) plant(33.58, ridge, 1.89, 3.98);
  else oak(at(33.81, ridge, 2.19), t, rand(3.8, 5.2));
  // Downhill from the square, houses face the shore across a lane.
  house(42.79, 1.55, 12.31, -s * rand(14, 31), 1.01);
  if (!bridge) house(43.6, 1.55, 18.02, -s * rand(57, 72), 0.86);
  else plant(45, 1.54, 16.5, 3.46);
  for (let i = 0; i < 5; i++) plant(rand(46, 48), 1.56, rand(10, 16.9), rand(3.2, 6.5));
  if (s === t.pier) {
    landing(m, t, dock, s);
    if (!bridge && dock < 30.8) house(dock + 3.33, 1.55, 17.14, s * rand(5, 31), 0.77);
    else plant(dock + 2.21, 1.55, 15.76, 3.65);
  } else {
    house(dock + 2.78, 1.55, 14.88, s * rand(5, 25), 0.81);
    plant(dock + 1.19, 1.55, 11.43, 3.84);
    lantern(at(36.46, 1.55, 16.89));
  }
  if (!bridge) {
    for (let i = 0; i < 7; i++) plant(rand(39, 46), 2.13, rand(25, 31), rand(2, 5));
    if (t.snow) plant(bank + 2.75, 2.13, 28, 5.45);
    else oak(at(bank + 2.75, 2.12, 28), t, 5.44);
  }
  // Garden and pines frame the water near the camera.
  if (s === t.pier || bridge) house(41.73, 2.14, 37.89, -s * rand(20, 42), 1.36);
  else house(31.14, 2.14, 37.61, -s * rand(11, 34), 0.96);
  for (let i = 0; i < 9; i++) {
    plant(
      bridge ? rand(bank + 0.76, bank + 1.4) : s === t.pier ? rand(bank + 1, bank + 4.5) : rand(38, 46),
      2.14,
      rand(bridge ? 35 : 33, 41),
      rand(2.22, 5.4),
    );
  }
  lantern(at(36.8, 2.14, 42.54));
  for (let j = 0; j < 20; j++) plant(rand(39, 47), 2.51, rand(49, 54), rand(3.7, 7.8));
  for (let j = 0; j < 22; j++) plant(rand(39, 48), 3.94, rand(63, 75), rand(4.77, 10.2));
  for (let j = 0; j < 12; j++) plant(rand(bank - 0.45, near - 4), 2.61, rand(51, 55), rand(3, 6.37));
  if (!t.snow) oak(at(40.35, 2.14, 44.47), t, 6.74);
  // A second cluster on the inland slope, above the wall of rock.
  if (kind === 'watch' || kind === 'market') {
    house(31.93, ridge, -7.38, s * 24, 0.76);
    plant(30.93, ridge, -4.45, 3.2);
  } else
    for (let i = 0; i < 5; i++)
      plant(rand(point + 2.77, 32.32), ridge - 0.11, rand(-12.31, -7.27), rand(2.1, 4.64));
  const garden = (x, y, z, r) => {
    crown(m, tint(t.tree, 1.4), s * x, y + 0.16, z, r);
    if (!t.snow)
      for (let i = 0; i < 5; i++) {
        crown(
          m,
          i % 2 ? 'e69586' : 'ffa599',
          s * x + cos(i * 1.7) * r * 0.54,
          y + r * 0.63,
          z + sin(i * 1.7) * r * 0.5,
          r * 0.34,
        );
      }
  };
  garden(42.13, ridge, kind === 'church' ? 3.92 : 3.1, 0.76);
  garden(32.64, ridge, 2.25, 0.66);
  garden(40.56, 1.55, 14.27, 0.78);
  garden(37.89, 2.14, 41.58, 1.27);
  garden(bank + 1.13, 2.14, 38.95, 1.05);
  if (bridge) garden(36.9, 2.14, 36, 1.44);
  else garden(30, 2.14, 32.4, 1.12);
}
export function lakeside(m, t, rand) {
  ranges(m, t, rand);
  foothills(m, t, rand);
  district(m, t, rand, -1, t.places[0], t.bridge === -1);
  district(m, t, rand, 1, t.places[1], t.bridge === 1);
}
