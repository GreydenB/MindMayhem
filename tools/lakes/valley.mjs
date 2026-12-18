import { Mesh, sin, rng, mix, tint, clamp } from './mesh.mjs';
import { pine } from './architecture.mjs';
import { lakeside } from './lakeside.mjs';
import { highlands } from './highlands.mjs';

const jade = {
  seed: 79,
  sky: ['264067', '557ea0', 'ffcf99'],
  lamp: 'fff8ca',
  sun: [36, -17.83, 2.4],
  water: ['95c1bc', '428fa4', '204772'],
  ridge: ['527394', '37657d', '254762'],
  ambient: [0.53, 0.49, 0.52],
  direct: [0.57, 0.49, 0.39],
  rim: 'af3c44',
  flag: 'ff6e37',
  places: ['church', 'watch'],
  pier: 1,
  bridge: -1,
  grass: '819545',
  tree: '234f45',
  leaf: 'b0b63b',
  roof: '99503c',
};
const menu = {
  ...jade,
  seed: 345,
  menu: true,
  night: true,
  sky: ['111842', 'a3639a', 'ffbf91'],
  lamp: 'fff7bd',
  sun: [41.68, -20.54, 2.47],
  water: ['fea48e', '456c9c', '142849'],
  ridge: ['565da1', '393d82', '192a64'],
  ambient: [0.4, 0.35, 0.59],
  direct: [0.68, 0.46, 0.29],
  light: [0.96, 0.97, 0.56],
  roof: '4154ad',
  rim: '252652',
  flag: 'fe5241',
  tree: '154764',
  leaf: 'cf475d',
  moss: '356277',
  rock: '45486d',
};

// Art direction is per lake. Paired landmarks, terrain seed, sun and the
// palette of the water and distant ridges all change with the setting.
const evening = { ambient: [0.5, 0.4, 0.53], direct: [0.67, 0.54, 0.39] };
const night = {
  ambient: [0.32, 0.31, 0.59],
  direct: [0.68, 0.52, 0.48],

  night: true,
};
const alpine = {
  ambient: [0.43, 0.46, 0.62],
  direct: [0.7, 0.59, 0.45],

  snow: true,
};

export const themes = {
  menu,
  'menu-narrow': { ...menu, narrow: true, sun: [42.18, -20.8, 1.76] },
  jade,
  fjord: {
    ...jade,
    seed: 622,
    places: ['beacon', 'market'],
    pier: -1,
    bridge: 1,
    grass: '778e60',
    tree: '1c5456',
    leaf: 'b0ad52',
    roof: '9d443c',
    sky: ['1c3062', '578cc1', 'ffcd9e'],
    sun: [-36, -17.48, 2.4],
    water: ['ffc4a0', '3f9aac', '113e64'],
    ridge: ['6685ae', '4b74a4', '254674'],
  },
  lagoon: {
    ...jade,
    seed: 35,
    places: ['castle', 'beacon'],
    pier: 1,
    bridge: 0,
    grass: '73a064',
    tree: '146065',
    leaf: '90ba3c',
    roof: 'ae4332',
    sky: ['25549e', '55bae2', 'ffdc9a'],
    sun: [38, -17.68, 2.08],
    water: ['a8d0da', '2b95b0', '0e467b'],
    ridge: ['5e9aca', '3386ae', '225487'],
  },
  coral: {
    ...jade,
    seed: 42,
    places: ['mill', 'church'],
    pier: -1,
    bridge: 1,
    grass: 'aba353',
    tree: '424e48',
    leaf: 'e89032',
    roof: 'a44138',
    sky: ['542b64', 'e27972', 'fff3a4'],
    sun: [-37, -17.52, 2.4],
    water: ['ffe1a2', 'ec8869', '753865'],
    ridge: ['e28582', 'bf627a', '71395f'],
  },
  dawn: {
    ...jade,
    ...evening,
    seed: 686,
    places: ['watch', 'mill'],
    pier: 1,
    bridge: 0,
    grass: '899052',
    tree: '344762',
    leaf: 'df7e46',
    roof: '435376',
    sky: ['343874', '9884ca', 'ffc58c'],
    sun: [-37, -17.12, 2.4],
    water: ['ffbd96', 'bb7b9b', '45428e'],
    ridge: ['aa7cb4', '7563a4', '463a86'],
    rim: '533968',
    flag: 'ec354e',
  },
  honey: {
    ...jade,
    ...evening,
    seed: 184,
    places: ['church', 'mill'],
    pier: 1,
    bridge: -1,
    grass: 'b5aa4d',
    tree: '364e48',
    leaf: 'ed962a',
    roof: '8d4641',
    sky: ['673b72', 'd77991', 'ffda90'],
    sun: [36, -17.07, 2.15],
    water: ['f9b38d', 'a76480', '3f4876'],
    ridge: ['c38094', '944e80', '513973'],
  },
  orchard: {
    ...jade,
    seed: 293,
    places: ['mill', 'market'],
    pier: -1,
    bridge: 1,
    grass: '95a538',
    tree: '1c5d47',
    leaf: 'da9124',
    roof: '9d4234',
    sky: ['224973', '558fc1', 'fee7a2'],
    sun: [37, -17.3, 2.22],
    water: ['adbebd', '4b9daa', '17436b'],
    ridge: ['73a3a3', '4d8e8c', '255375'],
  },
  mint: {
    ...jade,
    seed: 126,
    places: ['market', 'church'],
    pier: -1,
    bridge: 0,
    grass: '68a459',
    tree: '176460',
    leaf: 'dbad42',
    roof: '92463c',
    sky: ['163d77', '4386b2', 'b0f4c5'],
    sun: [-37, -17.28, 2.4],
    water: ['98e4cb', '338f97', '145976'],
    ridge: ['69a8af', '22718f', '1a4c72'],
  },
  dune: {
    ...jade,
    ...evening,
    seed: 223,
    places: ['watch', 'market'],
    pier: 1,
    bridge: -1,
    grass: 'aa8043',
    tree: '395b57',
    leaf: 'db8636',
    roof: '367578',
    sky: ['5c326b', 'c45f72', 'ffe794'],
    sun: [-37, -17.84, 2.4],
    water: ['ffbf80', 'd96764', '673761'],
    ridge: ['d68573', 'b94f5b', '823465'],
    rim: '425786',
  },
  dusk: {
    ...jade,
    ...evening,
    seed: 26,
    places: ['castle', 'watch'],
    pier: -1,
    bridge: 1,
    grass: '677347',
    tree: '273c50',
    leaf: 'ba6238',
    roof: '7e3344',
    sky: ['222357', '8155a9', 'ffac8c'],
    sun: [37, -17.67, 2.4],
    water: ['ffab92', '7d5da5', '2b3279'],
    ridge: ['765c9f', '563e8c', '262467'],
    rim: '6d2550',
  },
  twilight: {
    ...jade,
    ...night,
    seed: 258,
    lamp: 'd9edff',
    places: ['market', 'castle'],
    pier: 1,
    bridge: 0,
    grass: '567458',
    tree: '23305c',
    leaf: 'c66560',
    roof: 'ae3852',
    sky: ['1d1953', '48388c', 'f48c96'],
    sun: [-37, -17.91, 2.4],
    water: ['d68ca5', '5656ac', '222154'],
    ridge: ['6748ab', '493d93', '1f2667'],
  },
  night: {
    ...jade,
    ...night,
    seed: 1932,
    places: ['beacon', 'castle'],
    pier: 1,
    bridge: -1,
    grass: '436452',
    tree: '1e3154',
    leaf: 'b43d61',
    roof: '445698',
    sky: ['0b113e', '312778', 'b974ac'],
    sun: [-37, -17.11, 2.1],
    water: ['b575b3', '493f96', '13174a'],
    ridge: ['563b92', '382c74', '222050'],
    lamp: 'bcf9fe',
  },
  frost: {
    ...jade,
    ...alpine,
    seed: 5989,
    places: ['market', 'watch'],
    pier: -1,
    bridge: 0,
    grass: 'dbe7ff',
    tree: '244776',
    leaf: '226380',
    roof: '4f5175',
    sky: ['1c3474', '699bd7', 'e6ffeb'],
    sun: [-37, -17.5, 2.4],
    water: ['b1f6fb', '528bcd', '34437e'],
    ridge: ['a4b4ec', '6499d5', '4265ac'],
    rim: '423577',
  },
  polar: {
    ...jade,
    ...alpine,
    seed: 230,
    places: ['church', 'castle'],
    pier: -1,
    bridge: 1,
    grass: 'e1eeff',
    tree: '23486e',
    leaf: '226380',
    roof: '415589',
    sky: ['1b3166', '6b8fcc', 'cef8ff'],
    sun: [38, -17.67, 2.03],
    water: ['a1e6f2', '4a97c3', '294480'],
    ridge: ['8a9ed9', '5a77b3', '345790'],
    rim: '403e7f',
  },
};

// Irregular triangular ridges. Each summit has a back slope and two lower
// spurs extending toward the lake. Contour rings meet at a shared shoreline.
function mountains(m, t, rand) {
  for (let layer = 0; layer < 3; layer++) {
    const paint = t.ridge[layer],
      fog = [0.47, 0.36, 0.25][layer];
    const rows = [];
    for (let i = -10; i <= 10; i++) {
      const x = i * 6.6 + rand(-1.47, 1.47);
      const z = [-46, -37, -29][layer] + rand(-1.2, 1.2);
      const height = clamp((Math.abs(x) + rand(-6, 7)) / 32);
      const rise = (0.14 + 0.86 * height) * [1, 0.58, 0.33][layer];
      const profile = !layer ? 1.1 - 0.79 * clamp((Math.abs(x) - 29) / 8) : 1;
      const y = profile * rise * (Math.abs(i) % 2 === layer % 2 ? rand(8, 13.5) : rand(2, 7.5)) * 1.35 + 1;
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
          if (layer > 0 || Math.max(x[1], y[1], z[1]) < 10) return m.face(mat, x, y, z);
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
            if (pts.length >= 3) m.face(side > 0 ? { rgb: 'ceb4eb', haze: fog } : mat, ...pts);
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
  if (!t.menu) {
    lakeside(m, t, rand);
    return m.faces;
  }
  mountains(m, t, rand);
  highlands(m, t, rand);
  for (const tree of t.saplings) {
    if (clear(m, tree[0], tree[1], tree[2], tree[3] * 0.22)) pine(m, ...tree);
  }
  return m.faces;
}
