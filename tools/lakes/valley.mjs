import { Mesh, PI, cos, sin, range, rng, mix, tint, clamp } from './mesh.mjs';
import { terrace, castle, bluff, skiff, pine } from './architecture.mjs';

const jade = {
  seed: 79,
  sky: ['264067', '4198a0', 'c4f0c3'],
  lamp: 'fff8ca',
  sun: [-24, -16.3, 2.52],
  water: ['96d89f', '42b39e', '195780'],
  ridge: ['539da1', '317d81', '23566b'],
  ambient: [0.61, 0.49, 0.66],
  direct: [0.62, 0.54, 0.42],
  roof: 'fa6338',
  rim: 'af3c44',
  flag: 'ff6e37',
  tree: '174962',
  leaf: 'ed8835',
  places: ['gazebo', 'bell'],
};
const menu = {
  ...jade,
  seed: 345,
  menu: true,
  night: true,
  sky: ['111842', '52559e', 'feb291'],
  lamp: 'fff7bd',
  sun: [12, -18.8, 2.37],
  water: ['f2a989', '4d7caa', '142849'],
  ridge: ['67649b', '434483', '182c60'],
  ambient: [0.33, 0.31, 0.56],
  direct: [0.69, 0.44, 0.32],
  light: [-0.99, 1, 0.66],
  roof: '4154ad',
  rim: '252652',
  flag: 'fe5241',
  tree: '154764',
  leaf: 'cf475d',
  moss: '356277',
  rock: '45486d',
  places: ['castle', 'castle'],
};

// Art direction is per lake. Paired landmarks, terrain seed, sun and the
// palette of the water and distant ridges all change with the setting.
const evening = { ambient: [0.46, 0.38, 0.63], direct: [0.79, 0.58, 0.44], tree: '28376b', leaf: 'e46242' };
const night = {
  ambient: [0.32, 0.31, 0.59],
  direct: [0.68, 0.52, 0.48],
  tree: '192c5f',
  leaf: 'da5077',
  night: true,
};
const alpine = {
  ambient: [0.45, 0.51, 0.79],
  direct: [0.79, 0.62, 0.47],
  tree: '244776',
  leaf: '226380',
  snow: true,
  rock: '899dc0',
};

export const themes = {
  menu,
  jade,
  fjord: {
    ...jade,
    seed: 622,
    places: ['beacon', 'gate'],
    coast: true,
    sky: ['1c3062', '578cc1', 'ffcd9e'],
    sun: [24, -17, 2.6],
    water: ['ffc4a0', '3f9aac', '113e64'],
    ridge: ['6685ae', '4b74a4', '254674'],
    roof: 'bc4047',
    tree: '104974',
    leaf: '428970',
  },
  lagoon: {
    ...jade,
    seed: 35,
    places: ['gate', 'beacon'],
    coast: true,
    sky: ['25549e', '55bae2', 'ffdc9a'],
    sun: [-21, -16, 2.08],
    water: ['abecdf', '16aabd', '0e467b'],
    ridge: ['5e9aca', '3386ae', '225487'],
    roof: 'cc4940',
    tree: '0c7172',
  },
  coral: {
    ...jade,
    seed: 42,
    places: ['mill', 'bell'],
    sky: ['542b64', 'e27972', 'fff3a4'],
    sun: [-21, -17.8, 2.69],
    water: ['ffe1a2', 'ec8869', '753865'],
    ridge: ['e28582', 'bf627a', '71395f'],
    roof: 'c8284b',
    leaf: 'ff9231',
    tree: '403468',
  },
  dawn: {
    ...jade,
    ...evening,
    seed: 686,
    places: ['dome', 'mill'],
    sky: ['343874', '9884ca', 'ffc58c'],
    sun: [19, -16, 2.94],
    water: ['ffbd96', 'bb7b9b', '45428e'],
    ridge: ['aa7cb4', '7563a4', '463a86'],
    roof: '3776a9',
    rim: '533968',
    flag: 'ec354e',
  },
  honey: {
    ...jade,
    ...evening,
    seed: 184,
    places: ['chapel', 'mill'],
    sky: ['673b72', 'd77991', 'ffda90'],
    sun: [-27, -15.3, 2.15],
    water: ['ffc497', 'cd6877', '4d4986'],
    ridge: ['c38094', '944e80', '513973'],
    roof: 'bc4650',
    leaf: 'ffaa28',
    tree: '54537a',
  },
  orchard: {
    ...jade,
    seed: 293,
    places: ['mill', 'chapel'],
    sky: ['224973', '558fc1', 'fee7a2'],
    sun: [24, -17.7, 2.22],
    water: ['f3e4a3', '4bb3a6', '1e6682'],
    ridge: ['73a3a3', '4d8e8c', '255375'],
    roof: 'ce453b',
    tree: '0d7670',
    leaf: 'ffb024',
  },
  mint: {
    ...jade,
    seed: 126,
    places: ['dome', 'gazebo'],
    roof: 'f17439',
    sky: ['163d77', '4386b2', 'b0f4c5'],
    sun: [-19, -15.5, 2.4],
    water: ['baffc9', '37c7ac', '156587'],
    ridge: ['69a8af', '22718f', '1a4c72'],
  },
  dune: {
    ...jade,
    ...evening,
    seed: 223,
    places: ['bell', 'dome'],
    sky: ['5c326b', 'c45f72', 'ffe794'],
    sun: [-24, -17.1, 3.21],
    water: ['ffbf80', 'd96764', '673761'],
    ridge: ['d68573', 'b94f5b', '823465'],
    roof: '279e93',
    rim: '425786',
    tree: '264968',
    leaf: 'fb8039',
  },
  dusk: {
    ...jade,
    ...evening,
    seed: 26,
    places: ['castle', 'tower'],
    sky: ['222357', '8155a9', 'ffac8c'],
    sun: [20, -17.6, 2.79],
    water: ['ffab92', '7d5da5', '2b3279'],
    ridge: ['765c9f', '563e8c', '262467'],
    roof: '9e2d50',
    rim: '6d2550',
  },
  twilight: {
    ...jade,
    ...night,
    seed: 258,
    places: ['gate', 'dome'],
    sky: ['1d1953', '48388c', 'f48c96'],
    sun: [-20, -17.3, 2.44],
    water: ['d68ca5', '5656ac', '222154'],
    ridge: ['6748ab', '493d93', '1f2667'],
    roof: 'cb3759',
    leaf: 'f36940',
  },
  night: {
    ...jade,
    ...night,
    seed: 1932,
    places: ['tower', 'castle'],
    sky: ['0b113e', '312778', 'b974ac'],
    sun: [-21, -17.7, 2.1],
    water: ['b575b3', '493f96', '13174a'],
    ridge: ['563b92', '382c74', '222050'],
    roof: '4a56b8',
    lamp: 'bcf9fe',
  },
  frost: {
    ...jade,
    ...alpine,
    seed: 5989,
    places: ['bell', 'gate'],
    sky: ['1c3474', '699bd7', 'e6ffeb'],
    sun: [-18, -17.7, 2.5],
    water: ['b1f6fb', '528bcd', '34437e'],
    ridge: ['a4b4ec', '6499d5', '4265ac'],
    roof: '376bb7',
    rim: '423577',
  },
  polar: {
    ...jade,
    ...alpine,
    seed: 230,
    places: ['chapel', 'castle'],
    sky: ['1b3166', '6b8fcc', 'cef8ff'],
    sun: [-24, -18.8, 2.03],
    water: ['a1e6f2', '4a97c3', '294480'],
    ridge: ['8a9ed9', '5a77b3', '345790'],
    roof: '485fa6',
    rim: '403e7f',
  },
};

// Irregular triangular ridges. Each summit has a back slope and two lower
// spurs extending toward the lake. Contour rings meet at a shared shoreline.
function mountains(m, t, rand) {
  const alpine = t.snow || t.menu;
  for (let layer = 0; layer < 3; layer++) {
    const paint = t.ridge[layer],
      fog = [0.47, 0.36, 0.25][layer];
    const rows = [];
    for (let i = -10; i <= 10; i++) {
      const x = i * 6.6 + rand(-1.47, 1.47);
      const z = [-46, -37, -29][layer] + rand(-1.2, 1.2);
      const height = clamp((Math.abs(x) + rand(-6, 7)) / 32);
      const rise = (0.14 + 0.86 * height) * [1, 0.58, 0.33][layer];
      const y =
        rise * (Math.abs(i) % 2 === layer % 2 ? rand(8, 13.5) : rand(2, 7.5)) * (alpine ? 1.35 : 1) + 1;
      rows.push([
        [x, -1, z - 3],
        [x, y, z],
        [x + rand(-1.94, 1.94), y * rand(0.33, 0.62), z + rand(1, 2.7)],
        [x + rand(-1.55, 1.55), y * 0.21, z + rand(3.1, 4.5)],
        [x, -0.4, z + rand(5.1, 7.5)],
      ]);
    }
    for (let i = 1; i < rows.length; i++) {
      for (let j = 1; j < rows[i].length; j++) {
        const [a, b, c, d] = [rows[i - 1][j - 1], rows[i][j - 1], rows[i][j], rows[i - 1][j]];
        const ridge = (x, y, z) => {
          const mat = { rgb: tint(paint, rand(0.88, 1.08)), haze: fog };
          if (!alpine || layer > 0 || Math.max(x[1], y[1], z[1]) < 10) return m.face(mat, x, y, z);
          // Split each triangle along a common, jagged snow line.
          const level = (p) => p[1] - 9.1 - sin(p[0] * 7 + p[2]) * 2.4;
          for (const side of [1, -1]) {
            const pts = [];
            for (const [a, b] of [
              [x, y],
              [y, z],
              [z, x],
            ]) {
              const u = level(a),
                v = level(b);
              if (u * side >= 0) pts.push(a);
              if (u * v < 0) pts.push(mix(a, b, u / (u - v)));
            }
            if (pts.length >= 3)
              m.face(side > 0 ? { rgb: t.snow ? 'def7ff' : 'ceb4eb', haze: fog } : mat, ...pts);
          }
        };
        if (rand() > 0.5) {
          ridge(a, b, c);
          ridge(a, c, d);
        } else {
          ridge(a, b, d);
          ridge(b, c, d);
        }
      }
    }
  }
}

// Reject a planting if any higher ledge, tower or previously planted
// crown occupies its footprint. Test in world XZ after composing the shore.
function clear(m, x, y, z, r) {
  return !m.faces.some(({ a, b, c }) => {
    if (
      Math.max(a[1], b[1], c[1]) < y + 0.1 ||
      Math.min(a[0], b[0], c[0]) > x + r ||
      Math.max(a[0], b[0], c[0]) < x - r ||
      Math.min(a[2], b[2], c[2]) > z + r ||
      Math.max(a[2], b[2], c[2]) < z - r
    )
      return false;
    const side = (p, q) => (x - p[0]) * (q[2] - p[2]) - (z - p[2]) * (q[0] - p[0]);
    const u = side(a, b),
      v = side(b, c),
      w = side(c, a);
    const area = u + v + w;
    return (
      (u * area >= 0 &&
        v * area >= 0 &&
        w * area >= 0 &&
        Math.abs(area) > 1e-6 &&
        (u * c[1] + v * a[1] + w * b[1]) / area > y + 0.1) ||
      [a, b, c].some((p) => p[1] > y + 0.1 && Math.hypot(p[0] - x, p[2] - z) < r)
    );
  });
}

export function scene(theme) {
  const t = { ...theme, saplings: [] };
  const m = new Mesh(),
    rand = rng(t.seed);
  mountains(m, t, rand);
  for (const s of [-1, 1]) {
    const building = t.places[s < 0 ? 0 : 1];
    if (building === 'castle') {
      const zoom = t.menu ? 1.11 : 0.98;
      const a = m.group(s * 39.52, 0, (t.menu ? -1.6 : -2) + s * 2.02, -s * (s > 0 ? 31 : 37), zoom);
      castle(a, t, s);
      bluff(a, t, rand, 10.5, t.menu ? 6.79 : 4.3, 9.1, 0, 7.08);
      for (const sign of [-1, 1]) {
        bluff(a.group(sign * 10.02, 0, 7.4), t, rand, 2.65, 3.1, 3.1, 3);
        bluff(a.group(sign * 5, 0, 10.24), t, rand, 2.13, 1.15, 2.31, 0);
        bluff(a.group(sign * 7, 0, 12), t, rand, 1.16, 0.71, 1.9);
      }
    } else {
      const a = m.group(
        s * 39.3,
        0,
        4.9 + s * 1.54,
        -s * (31 + (t.seed % 11)),
        building === 'mill' ? 1.3 : 1.42,
      );
      terrace(a, t, building);
    }
    if (t.snow || t.coast) {
      for (let i = 0; i < 6; i++) {
        const r = rand(0.43, 1.68);
        bluff(m.group(s * rand(22, 43), 0, rand(-16, -9)), t, rand, r, r * rand(0.4, 0.9), r * 0.83);
      }
      if (t.coast) skiff(m.group(s * 25, 0, rand(-6, 7), -s * 68, rand(0.71, 0.89)), t);
      if (t.snow && building !== 'castle') {
        for (let i = 0; i < 4; i++)
          bluff(m.group(s * (30 + i * 4), 0, -8.4 - i), t, rand, 4.1, rand(1, 2.7), 3.5, 4);
      }
    }
    if (t.menu) {
      for (let i = 0; i < 6; i++) {
        bluff(m.group(s * rand(44.6, 51), 0, 11 + i * 5), t, rand, rand(3.7, 6.5), rand(1.9, 5.2), 5, 4);
        bluff(m.group(s * rand(27, 47), 0, rand(-23, -13)), t, rand, rand(4, 9), rand(3, 7.8), 4, 6);
      }
      for (const [x, z, r] of [
        [26, -18, 4.6],
        [22, -17, 2.8],
        [19, -15, 1.2],
        [32, 24, 1.39],
        [31, 26, 0.66],
      ])
        bluff(m.group(s * x, 0, z + s * 3), t, rand, r, r * 0.51, r * 0.56, r > 2 ? 2 : 0);
    }
  }
  for (const tree of t.saplings) {
    if (clear(m, tree[0], tree[1], tree[2], tree[3] * 0.22)) pine(m, ...tree);
  }
  return m.faces;
}
