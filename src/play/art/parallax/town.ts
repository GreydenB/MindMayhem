import { random } from '../../engine.js';
import type { Village } from '../../rules/Parallax.js';
import { Model, dark, pine, timber, ivory, gold, snow } from './model';
import { pi, mix, sides, type Point } from '../wild/mesh';
import { building } from './buildings';

const palettes = [
  {
    grass: 0x92c567,
    path: 0xe6bd85,
    shadow: 0x759557,
    water: 0x30bcb6,
    sky: 0x68b7ee,
    mist: 0xffedbf,
    ridge: 0x779ead,
  },
  {
    grass: 0xd9ce80,
    path: 0xffd599,
    shadow: 0xa5aa67,
    water: 0x199ac0,
    sky: 0x48b3f4,
    mist: 0xffecbe,
    ridge: 0x709fbb,
  },
  {
    grass: 0xe0edff,
    path: 0xacbde0,
    shadow: 0x98b2d6,
    water: 0x57bdda,
    sky: 0x7590dc,
    mist: 0xffdbce,
    ridge: 0x788bbb,
  },
  {
    grass: 0x9bc65d,
    path: 0xe7be8a,
    shadow: 0x6e9359,
    water: 0x209fbd,
    sky: 0x5aa7da,
    mist: 0xffdeb6,
    ridge: 0x6179a2,
  },
];
function tree(m: Model, theme: number, variant: number) {
  m.round(0, 0, 0, 0.21, 0.12, 1.45, timber, 6);
  if (theme === 1) {
    for (let i = 0; i < 8; i++)
      m.at(0, 1.4, 0, (i * pi) / 4, 1, () => {
        const end: Point = [1.27, i % 2 ? 0 : -0.32, 0],
          peak: Point = [0.73, i % 2 ? 0.54 : 0.26, 0];
        for (const s of sides) m.quad(peak, [0, 0, 0], [0.62, 0.12, s * 0.37], end, s < 0 ? pine : 0x50b66a);
      });
  } else if (theme === 2 || (theme === 3 && variant !== 1)) {
    for (let j = 0; j < 3; j++) {
      const r = 1.12 - j * 0.22;
      m.round(0, 0.49 + j * 0.73, 0, r, 0, 1.92, pine, 7);
      if (theme === 2) m.round(0, 0.82 + j * 0.73, 0, r * 0.94, 0, 1.75, snow, 7);
    }
  } else {
    const leaf = [0x55a343, 0xf37e41, 0x9cc332, 0x348a54][variant];
    m.round(0, 0.75, 0, 0.59, 1.14, 1.08, leaf, 8);
    m.round(0, 1.83, 0, 1.14, 0.74, 0.92, leaf, 8);
    m.round(0, 2.75, 0, 0.74, 0, 0.54, leaf, 8);
    m.round(-0.74, 1.28, 0.33, 0.48, 0, 0.89, mix(leaf, 0xffec64, 0.26), 6);
  }
}
function bridge(m: Model, x: number, z: number) {
  m.at(x, 0, z, 0, 1, () => {
    for (let i = -6; i <= 6; i++) {
      const high = 0.34 - i * i * 0.008;
      m.box(i * 0.27, high - 0.16, 0, 0.266, 0.16, 2.1, i % 2 ? 0xd57840 : 0xea9556);
      for (const s of sides) {
        if (i % 3 === 0) m.box(i * 0.27, high, 1.04 * s, 0.17, 0.86, 0.17, 0xac3b32);
        m.box(i * 0.27, high + 0.66, 1.04 * s, 0.31, 0.16, 0.18, 0xdb4e36);
      }
    }
  });
}
function fountain(m: Model) {
  m.round(0, 0.06, 0, 1.57, 1.46, 0.27, 0x646891, 12);
  m.round(0, 0.33, 0, 1.5, 1.54, 0.16, ivory, 12);
  m.round(0, 0.49, 0, 1.33, 1.33, 0.023, -0x39ced7, 12);
  m.round(0, 0.51, 0, 0.45, 0.24, 0.75, ivory);
  m.round(0, 1.24, 0, 0.29, 0.83, 0.27, gold);
  m.round(0, 1.51, 0, 0.85, 0.8, 0.13, ivory);
  for (let j = 0; j < 6; j++) {
    const a = (j * pi) / 3,
      p = (r: number, y: number): Point => [r * Math.sin(a), y, r * Math.cos(a)];
    m.tube(
      [p(0, 1.68), p(0.57, 1.86), p(0.98, 1.48), p(1.11, 0.51)],
      [0.08, 0.055, 0.045, 0.08],
      -0x94fcff,
      4,
    );
  }
  m.round(0, 1.62, 0, 0.22, 0, 0.71, -0xe0ffff, 6);
}
function garden(m: Model, x: number, z: number, tone: number) {
  m.box(x, 0.02, z, 2.28, 0.18, 1.18, timber);
  m.box(x, 0.18, z, 2.21, 0.27, 1.11, 0x428437);
  for (let i = -2; i <= 2; i++) {
    const c = i % 2 ? tone : 0xfff5a3;
    m.round(x + 0.41 * i, 0.42, z + 0.2 * (i % 2), 0.16, 0.22, 0.22, c, 5);
  }
}
function visitor(m: Model, coat: number) {
  for (const s of sides) {
    m.box(0.17 * s, 0, 0, 0.22, 0.5, 0.29, dark);
    m.box(0.17 * s, 0.02, 0.06, 0.25, 0.25, 0.42, 0x482538);
    m.box(0.39 * s, 0.65, 0, 0.21, 0.46, 0.3, coat);
  }
  m.round(0, 0.31, 0, 0.48, 0.32, 0.86, coat, 8);
  m.round(0, 0.96, 0, 0.44, 0.39, 0.2, ivory, 8);
  m.round(0, 1.1, 0, 0.3, 0.43, 0.5, 0xffb177, 9);
  m.box(0, 1.29, 0.39, 0.13, 0.14, 0.16, 0xdd7854);
  m.round(0, 1.59, 0, 0.57, 0.57, 0.105, dark, 9);
  m.round(0, 1.69, 0, 0.45, 0.34, 0.34, coat, 9);
  m.round(0, 2.02, 0, 0.15, 0, 0.21, gold, 7);
  m.box(0, 0.56, -0.4, 0.49, 0.51, 0.19, 0x813738);
  m.box(0, 0.84, -0.44, 0.55, 0.18, 0.18, 0xed9241);
}
// Silhouettes across the water. They stay in world space, so a turn
// toward the harbor or the keep changes the horizon as well as the street.
function horizon(m: Model, theme: number) {
  if (theme === 0) {
    m.round(0, -0.8, 0, 8, 5, 1.7, 0x68935a, 9);
    for (const s of [-1, 0, 1]) {
      const x = s * 3,
        h = s === 0 ? 7 : 4.7;
      m.round(x, 0.8, 0, 1.38, 1.32, h, 0xeac095, 8);
      m.round(x, h + 0.57, 0, 1.63, 1.6, 0.43, 0xedc79c, 8);
      m.round(x, h + 1, 0, 1.78, 0, 2.8, s === 0 ? 0xb43848 : 0x305f8a, 8);
      for (let i = 0; i < 8; i++)
        m.at(x, h - 1.12, 0, (i * pi) / 4, 1, () => m.box(0, 0, 1.22, 0.35, 0.99, 0.08, 0x4e405f));
    }
    m.box(0, 10.5, 0, 0.11, 1.74, 0.11, timber);
    m.tri([0, 12.22, 0], [2.52, 11.77, 0], [0, 11.26, 0], -0xeb454f);
  } else if (theme === 1) {
    m.round(0, -0.65, 0, 6, 3, 0.87, 0xe9cc91, 9);
    for (const s of sides) m.at(1.13 * s, 0, 0, 0.56 * s, s === 1 ? 1.6 : 1, () => tree(m, 1, 0));
  } else {
    for (let j = 0; j < 7; j++) {
      const k = j - 3;
      m.round(1.79 * k, -1.3, 0, 2.75, 0, 5 - Math.abs(k) * 0.5, theme === 2 ? 0xa0bcdf : 0x448576, 6);
      m.at(k * 1.79, 1.12, 0, 0.4, j % 2 === 0 ? 0.7 : 1.2, () => tree(m, theme, 0));
    }
  }
}
function skiff(m: Model, sail: number) {
  // Keel, gunwales, mast and two folded triangular sails.
  m.round(0, -0.36, 0, 0.46, 0.79, 0.46, timber, 6);
  m.round(0, 0.06, 0, 0.81, 0.85, 0.13, ivory, 6);
  for (const s of sides) {
    m.tri([-0.7, 0.11, s * 0.52], [1.69, 0.39, 0], [0.2, -0.31, 0], 0x814237);
    m.tri([-0.7, 0.11, s * 0.52], [1.69, 0.39, 0], [0.2, 0.19, 0], 0xbe663e);
  }
  m.box(0, 0, 0, 0.082, 3.56, 0.082, timber);
  m.tri([0, 3.53, 0], [0.84, 3.34, 0], [0, 3.15, 0], -sail);
  m.tri([0.11, 0.48, 0.05], [0.11, 3.11, 0.05], [1.52, 0.48, 0.02], -ivory);
  m.tri([-0.1, 0.47, 0], [-0.1, 2.61, 0], [-1.03, 0.47, 0], -sail);
  for (let j = 0; j < 4; j++) m.slab(-1 - j * 0.36, -0.33, 0, 0.12, 0.8 + j * 0.29, -0x94eeef);
}
function marker(m: Model) {
  for (const [r, c] of [
    [1, -0x432547],
    [0.89, -0xffcd23],
    [0.68, -0xfff4a7],
  ]) {
    m.round(0, 0.12 + (1 - r) * 0.06, 0, r, r, 0.014, c, 24);
  }
}

// A common, immutable set of world-space triangles for all five cameras.
export function buildVillage(town: Village) {
  const { theme, stage, plots, people, river } = town;
  const rng = random(town.artSeed);
  const { grass, path, shadow, water, sky, mist, ridge } = palettes[theme];
  const m = new Model();
  const wide = stage === 3,
    w = wide ? 15.5 : 13.2,
    d = wide ? 12.4 : 11;
  const waterY = -0.37;
  m.slab(0, waterY, 0, 140, 140, water);
  for (let i = 0; i < 390; i++) {
    const x = rng.int(600) * 0.1 - 30,
      z = rng.int(540) * 0.1 - 27;
    if (Math.abs(x) < w && Math.abs(z) < d && Math.abs(x - river) > 1.4) continue;
    m.slab(
      x,
      waterY + 0.025,
      z,
      0.3 + rng.int(19) * 0.11,
      0.045 + rng.int(3) * 0.035,
      -mix(water, ivory, rng.int(7) * 0.1 + 0.2),
    );
  }
  // Layered islands, peaks and clouds give every street a horizon.
  for (let i = 0; i < 31; i++) {
    const a = (i * 2 * pi) / 31,
      x = 36 * Math.sin(a),
      z = 36 * Math.cos(a);
    const h = (theme === 1 ? 1.7 : theme === 3 ? 11 : theme === 2 ? 8 : 4) * (1 + rng.int(100) * 0.01);
    m.round(x, -1, z, 8.5, 0, h, ridge, 7);
    if (theme >= 2) m.round(x, -1 + h * 0.64, z, 3.2, 0, h * 0.36 + 0.06, snow, 7);
    if (i % 3 === 0) m.blob(xyz(32, a, 6 + rng.int(8)), [5, 1.1, 2], -0xfff5df, 0, 7, 4);
  }
  for (let i = 0; i < 4; i++) {
    const a = pi * 0.5 * i + 0.32;
    const [x, , z] = xyz(28, a, 0);
    m.at(x, 0, z, a + pi, 1, () => horizon(m, theme));
  }
  function xyz(r: number, a: number, y: number): Point {
    return [r * Math.sin(a), y, r * Math.cos(a)];
  }
  for (const s of sides) {
    const edge = river + s * 1.34;
    const span = w - s * edge,
      x = (s * w + edge) * 0.5;
    m.box(x, -1.2, 0, span, 1.08, 2 * d, theme === 2 ? 0x8589ab : 0xac7050);
    m.box(x, -0.19, 0, span, 0.19, 2 * d, grass);
    m.box(edge, -0.48, 0, 0.15, 0.5, 2 * d, 0xc9a486);
    m.slab(x, 0.01, 0, span, 1.94, path);

    for (let i = -9; i <= 9; i++) {
      m.round(edge + 0.02 * s, -0.41, (i * d) / 9, 0.46, 0.31, 0.36, i % 2 ? 0x938789 : 0xc2ab93, 6);
    }
  }
  m.slab(0, 0.016, 0, 2.2, d * 2, path);
  m.round(0, 0.012, 0, 4.35, 4.35, 0.015, path, 16);
  // Stagger small stone courses over the cross streets and the central square.
  for (let j = -Math.floor(d / 0.42); j <= d / 0.42; j++) {
    for (let i = -Math.floor(w / 0.65); i <= w / 0.65; i++) {
      const x = i * 0.65 + (j % 2) * 0.31,
        z = j * 0.42;
      if (
        Math.abs(x - river) < 1.62 ||
        Math.abs(x) > w - 0.3 ||
        (Math.abs(x) > 1 && Math.abs(z) > 0.85 && Math.hypot(x, z) > 4.17)
      )
        continue;
      m.slab(x, 0.038, z, 0.607, 0.372, mix(path, i % 4 === 0 ? 0xb07b69 : ivory, 0.15 + rng.int(25) / 100));
    }
  }
  // Flecks of clover, poppies and slate break up the grassy banks.
  for (let i = 0; i < 450; i++) {
    const x = (rng.int(200) / 100 - 1) * (w - 0.32),
      z = (rng.int(200) / 100 - 1) * (d - 0.29);
    if (Math.abs(x - river) < 1.44 || Math.hypot(x, z) < 4.45 || Math.abs(x) < 1.19 || Math.abs(z) < 1.15)
      continue;
    m.slab(x, 0.012, z, 0.17 + rng.int(5) * 0.07, 0.19, mix(grass, i % 2 ? 0x5a9e61 : ivory, 0.19));
    if (i % 3 === 0 && theme !== 2) {
      m.tri([x - 0.08, 0.02, z], [x + 0.11, 0.02, z], [x + 0.15, 0.37, z], 0x65a13f);
      if (i % 2 === 0) m.round(x + 0.13, 0.28, z, 0.071, 0.1, 0.14, i % 4 ? 0xf95953 : 0xffdf79, 4);
    }
  }
  for (let i = -8; i <= 8; i++)
    for (const s of sides) {
      const rock = mix(theme === 2 ? 0x97b7e1 : 0x9e7867, ivory, rng.int(3) * 0.15);
      m.round(w * s, -0.5, (d * i) / 8, 0.86, 0.46, 0.47 + rng.int(4) * 0.13, rock, 6);
      if (Math.abs((i * w) / 8 - river) > 1.6)
        m.round((i * w) / 8, -0.53, s * d, 0.94, 0.56, 0.5 + rng.int(3) * 0.07, rock, 6);
    }
  bridge(m, river, 0);
  if (stage > 0) bridge(m, river, -d * 0.66);
  // Paved lanes connect the outlying homes to the square or to the bridge.
  const lanes: number[][] = [];
  for (const plot of plots.slice(4)) {
    const across = river * plot.x > 0;
    const x0 = across ? river + Math.sign(river) * 2 : 0;
    const z0 = across && plot.z < 0 ? -d * 0.66 : 0;
    const dx = plot.x - x0,
      dz = plot.z - z0;
    const steps = Math.ceil(Math.hypot(dx, dz) * 1.65);
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const x = x0 + dx * t + (across ? -0.36 : 0.92) * Math.sin(pi * t) * Math.sign(dx);
      const z = z0 + dz * t;
      if (Math.hypot(x, z) < 4.06 || Math.abs(x - river) < 1.76) continue;
      lanes.push([x, z]);
      m.round(x, 0.024, z, 0.72, 0.65, 0.017, path, 7);
      m.slab(x + 0.18 * (i % 2 ? 1 : -1), 0.044, z, 0.39, 0.35, mix(path, ivory, 0.23));
    }
  }
  fountain(m);
  for (const plot of plots) {
    m.shadow(shadow, () => building(m, plot, theme));
  }
  const clear = (x: number, z: number) =>
    Math.hypot(Math.abs(x) - 2.79, Math.abs(z) - 4.96) > 2 &&
    Math.abs(x - river) > 1.9 &&
    Math.abs(x) > 1.64 &&
    Math.abs(z) > 1.62 &&
    Math.hypot(x, z) > 4.9 &&
    lanes.every(([a, b]) => Math.hypot(x - a, z - b) > 1.02) &&
    plots.every((p) => Math.hypot(x - p.x, z - p.z) > 2.7) &&
    people.every((p) => {
      const dx = x - p.x,
        dz = z - p.z;
      return (
        dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw) < 0 ||
        Math.abs(dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw)) > (stage >= 2 ? 1.25 : 2.06)
      );
    });
  const planted: number[][] = [];
  for (let i = 0; i < 240 && planted.length < 17 + stage * 4; i++) {
    const x = (rng.int(201) / 100 - 1) * (w - 0.9),
      z = (rng.int(201) / 100 - 1) * (d - 0.85);
    if (!clear(x, z) || planted.some(([a, b]) => Math.hypot(x - a, z - b) < 1.91)) continue;
    planted.push([x, z]);
    if (planted.length % 4 === 0) garden(m, x, z, rng.pick([0xff4c58, 0xff8c55, 0xcd57ce]));
    else m.shadow(shadow, () => m.at(x, 0, z, 0, 0.56 + rng.int(49) / 100, () => tree(m, theme, rng.int(4))));
  }
  // Low beds and fences add foreground depth without concealing doorways.
  for (const s of sides)
    for (const k of sides) {
      garden(m, s * 2.79, k * 4.96, rng.pick([0xff5478, 0xff9b42, 0xa054e0]));
      for (let i = 0; i < 5; i++) m.box(s * (1.79 + i * 0.5), 0, k * 5.63, 0.14, 0.76, 0.14, ivory);
      for (const y of [0.24, 0.55]) m.box(s * 2.79, y, k * 5.63, 2.3, 0.1, 0.11, timber);
      if (theme === 1) {
        const x = s * (w + 2.45),
          z = k * 5.65;
        m.at(x, 0, z, s * 0.39 + k * 1.12, 0.84 + (0.5 + 0.5 * s) * 0.2, () =>
          skiff(m, k < 0 ? 0xff6256 : 0xfda932),
        );
      }
    }
  for (const s of sides)
    for (const k of sides) {
      const x = river + 1.81 * s,
        z = k * 1.35;
      if (
        people.some(
          (p) =>
            Math.hypot(p.x - x, p.z - z) < 1.15 ||
            Math.abs((x - p.x) * Math.cos(p.yaw) + (z - p.z) * Math.sin(p.yaw)) < 0.65,
        )
      )
        continue;
      m.box(x, 0.04, z, 0.14, 1.51, 0.14, dark);
      m.box(x, 1.51, z, 0.32, 0.45, 0.32, -0xffcf51);
      m.round(x, 1.96, z, 0.4, 0, 0.34, dark, 4);
    }
  const landscape = m.faces.length * 3;
  const offsets = [landscape];
  for (const [i, p] of people.entries()) {
    m.shadow(0xb18d74, () =>
      m.at(p.x, 0.05, p.z, pi - p.yaw, 1, () =>
        visitor(
          m,
          i === town.answer
            ? 0xffbc16
            : [0xf14f62, 0x7345b8, 0x1479ba, 0x159e96, 0xbc577f, 0x624ba2, 0xa34434][i],
        ),
      ),
    );
    offsets.push(m.faces.length * 3);
  }
  const p = people[town.answer];
  m.at(p.x, 0.04, p.z, pi - p.yaw, 1, () => marker(m));
  return { data: m.bake(), offsets, sky, mist };
}
export type Geometry = ReturnType<typeof buildVillage>;
