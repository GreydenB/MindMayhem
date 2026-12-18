import { Mesh, type Point, mix, pi } from './mesh';
import { range, type Random } from '../../engine';

type Biome = {
  sky: number;
  haze: number;
  slope: number;
  floor: number;
  bright: number;
  leaf: number;
  bark: number;
  shade: number;
  accent: number;
};
export const biomes: Biome[] = [
  {
    sky: 0x2cabb9,
    haze: 0xf6f1af,
    slope: 0x218c80,
    floor: 0x67a34d,
    bright: 0xafda4e,
    leaf: 0x08715d,
    bark: 0x4f3933,
    shade: 0x163c40,
    accent: 0xff6438,
  },
  {
    sky: 0xdb6a6b,
    haze: 0xffdda0,
    slope: 0xb8584d,
    floor: 0xe6ae48,
    bright: 0xffdc74,
    leaf: 0x86843a,
    bark: 0x67333d,
    shade: 0x9d5438,
    accent: 0xee6d31,
  },
  {
    sky: 0x5895b6,
    haze: 0xffe4a8,
    slope: 0x6c7792,
    floor: 0x9baf55,
    bright: 0xffbe40,
    leaf: 0x307469,
    bark: 0x754739,
    shade: 0x454758,
    accent: 0xe6552c,
  },
  {
    sky: 0x7097cf,
    haze: 0xffcba1,
    slope: 0x627d98,
    floor: 0x4eb5bc,
    bright: 0xb7da67,
    leaf: 0x34876b,
    bark: 0x6d4044,
    shade: 0x225b70,
    accent: 0xffc1cd,
  },
  {
    sky: 0x4779c9,
    haze: 0xffd9d7,
    slope: 0x728cd1,
    floor: 0xacc5e2,
    bright: 0xffffff,
    leaf: 0x92cbe8,
    bark: 0x5872a1,
    shade: 0x829bcf,
    accent: 0xe7edff,
  },
];
export function environment(place: number, rng: Random, pitch: number, ground: number, facing: number) {
  const mesh = new Mesh(),
    b = biomes[place];
  const jungle = place === 0,
    dry = place === 1,
    forest = place === 2,
    wet = place === 3,
    ice = place === 4;
  const pick = (v: number) => rng.int(2 * v + 1) - v;
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  // A painterly sky dome is behind the furthest peaks. Negative paint ids
  // are self-lit so the gradient and distant sun do not take terrain shading.
  const horizon = -198,
    skyY = (y: number, z: number) => (y - ground + z * sp) / cp;
  const sunX = facing * (42 + pick(14)),
    sunY = 32 + pick(10);
  const dawn = rng.chance(0.4);
  const sky = mix(b.sky, ice ? 0x66489f : wet ? 0x8055a4 : dry ? 0xaa2d60 : 0x286379, dawn ? 0.44 : 0.05);
  const haze = mix(b.haze, dawn ? 0xff9960 : 0xfff9cb, dawn ? 0.28 : 0.08);
  for (let i = 0; i < 90; i++) {
    const h = 55 - i * 1.3,
      l = h - 1.35;
    mesh.quad(
      [-102, skyY(h, -295), -295],
      [102, skyY(h, -295), -295],
      [102, skyY(l, -295), -295],
      [-102, skyY(l, -295), -295],
      -mix(sky, haze, Math.min(1, i / 42)),
    );
  }
  const sunRadius = 10 + rng.int(7);
  const sun: Point = [sunX, skyY(sunY, -284), -284];
  mesh.blob(sun, [sunRadius, sunRadius / cp, 1], -0xfff7cb, 0, 24, 12);
  for (let i = 0; i < 10; i++) {
    const x = pick(94),
      y = pick(19) + 25;
    mesh.blob(
      [x, skyY(y, -260), -260],
      [12 + rng.int(29), 0.6 + rng.int(3) * 0.6, 1],
      -mix(b.haze, 0xffffff, 0.3),
      0,
      6,
      3,
    );
  }
  // Silhouettes break into individual rock faces and snow caps close to camera.
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 9; i++) {
      const x = i * 30 - 118 + pick(11),
        z = horizon - j * -41;
      const h = (ice ? 48 : dry ? 19 : 33) + pick(12);
      const base: Point = [x, -12, z],
        ridge: Point = [x + pick(9), h, z];
      const color = mix(b.slope, b.haze, j ? 0.1 : 0.36);
      const ring = range(7).map((k): Point => [
        base[0] + Math.cos((k * pi * 2) / 7) * 44,
        -12,
        z + Math.sin((k * pi * 2) / 7) * 24,
      ]);
      mesh.fan(ring, ridge, color);
      if (ice)
        mesh.fan(
          ring.map(([x, , z], k): Point => [
            ridge[0] * 0.62 + x * 0.38,
            h * 0.62 - 3 + (k % 2) * 3,
            ridge[2] * 0.62 + z * 0.38 + 1,
          ]),
          [ridge[0], h + 1, ridge[2] + 0.5],
          0xe7f6ff,
        );
    }
  // Broken banks around a flat clearing for feet, cast shadows and ripples.
  const water = dawn ? 0x519bac : 0x329da5;
  // Low camera angles can see much farther down the near plane.
  const rows = Math.ceil((205 + (ground + 55) / sp) / 25);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < 12; i++) {
      const z = -200 + j * 25,
        x = -120 + i * 20;
      const pond = wet || (jungle && j >= 5 && j < 7) || (ice && j === 5);
      const base = pond ? (ice ? 0x85ccdf : water) : b.floor;
      const c = mix(base, 0xffffff, rng.int(9) / 100);
      const p = (u: number, v: number): Point => [u + Math.sin(u + v) * 3, 0, v + Math.cos(u - v) * 5];
      mesh.tri(p(x, z), p(x + 20, z), p(x, z + 25), c);
      mesh.tri(p(x + 20, z), p(x, z + 25), p(x + 20, z + 25), mix(c, b.shade, rng.int(11) / 100));
    }
  function leaf(x: number, y: number, z: number, size: number, dir: number, c: number) {
    const side = Math.sin(dir),
      rise = Math.cos(dir);
    const v = (t: number, w: number, depth = 0): Point => [
      x + size * (t * side + w * rise),
      y + size * (t * rise - w * side),
      z + size * depth,
    ];
    mesh.fan(
      [v(0, 0), v(0.36, -0.15), v(0.7, -0.13), v(1, 0, -0.18), v(0.6, 0.15), v(0.33, 0.12)],
      v(0.5, 0, 0.14),
      c,
    );
  }
  function tree(x: number, z: number, h: number) {
    const y = 0;
    if (wet) mesh.blob([x, -2, z], [32, 6, 21], mix(b.leaf, b.bark, 0.25), 0, 8, 4);
    else mesh.blob([x, 0, z], [h * 0.48, 0.32, h * 0.19], mix(b.floor, b.shade, 0.57), 0, 9, 3);
    if (forest && rng.chance(0.55)) {
      mesh.tube(
        [
          [x, y, z],
          [x, h, z],
        ],
        [h * 0.043, 1],
        b.bark,
        5,
      );
      for (let i = 0; i < 3; i++) {
        mesh.tube(
          [
            [x, h * (0.19 + i * 0.205), z],
            [x, h * (0.67 + i * 0.18), z],
          ],
          [h * (0.24 - i * 0.047), 0],
          mix(b.leaf, b.bright, i * 0.06),
          7,
        );
      }
      return;
    }
    const shift = pick(8);
    mesh.tube(
      [
        [x, y, z],
        [x + shift, h * 0.6, z],
        [x, h, z],
      ],
      [h * 0.069, h * 0.036, 1],
      b.bark,
      6,
    );
    const hue = forest ? rng.pick([b.bright, b.accent, 0xd68536]) : b.leaf;
    for (let i = -1; i <= 1; i++) {
      const u = x + i * h * (dry ? 0.55 : 0.32),
        v = h - Math.abs(i) * h * 0.18;
      mesh.tube(
        [
          [x + shift, h * 0.5, z],
          [u, v, z + i],
        ],
        [h * 0.043, 1],
        b.bark,
        5,
      );
      mesh.blob(
        [u, v, z + i],
        [h * (dry ? 0.52 : 0.38), h * (dry ? 0.12 : 0.32), h * 0.26],
        mix(hue, b.bright, rng.int(5) * 0.075),
        pick(15) * 0.01,
        7,
        4,
      );
    }
    if (jungle)
      for (let i = 0; i < 4; i++) {
        const dx = x + pick(14);
        mesh.tube(
          [
            [dx, h, z],
            [dx + pick(5), h * 0.72, z],
            [dx - 2, h * (0.26 + rng.int(33) / 100), z],
          ],
          [0.65, 0.55, 0.08],
          0x175049,
          4,
        );
      }
  }
  if (!ice)
    for (let i = 0; i < (dry ? 6 : wet ? 11 : 20); i++) {
      const x = pick(107);
      tree(x, -133 + pick(18), (dry ? 12 : wet ? 15 : 35) + rng.int(28));
    }
  for (let i = 0; i < 16; i++) {
    const x = i * 14 - 100,
      z = -87 + pick(18);
    const rock = ice || wet;
    mesh.blob(
      [x, 2, z],
      [11 + rng.int(16), rock ? 5 + rng.int(9) : 6 + rng.int(10), 12],
      mix(b.leaf, b.bright, rng.int(4) / 10),
      0,
      6,
      3,
    );
  }
  for (const s of [-1, 1]) {
    const x = s * (70 + pick(10)),
      z = -55 + pick(11);
    if (!wet && !ice) tree(x, z, dry ? 40 + pick(7) : 70 + pick(16));
    else mesh.blob([x, 0, z], [20, 12, 10], ice ? 0xbce8f4 : b.leaf, 0.2, 7, 4);
    if (jungle) {
      const trunk = s * (87 + pick(7));
      mesh.tube(
        [
          [trunk, 0, -21],
          [trunk - s * 10, 53, -27],
          [trunk + s * 3, 120, -29],
        ],
        [11, 6, 10],
        b.bark,
        7,
      );
      for (let i = 0; i < 12; i++)
        leaf(
          trunk,
          68,
          -12,
          24 + rng.int(31),
          -s * (0.92 + i * 0.17),
          mix(b.leaf, b.bright, rng.int(50) / 100),
        );
    }
  }
  if (wet || ice || jungle) {
    for (let i = 0; i < (wet ? 128 : 60); i++) {
      const x = pick(96),
        z = wet ? pick(110) : ice ? -70 + pick(9) : -49 + pick(21);
      mesh.blob(
        [x, 0.23, z],
        [2 + rng.int(13), 0.07, 0.26 + rng.int(2)],
        Math.abs(x - sunX) < 13 ? 0xffe9af : mix(b.floor, 0xe2ffff, 0.56),
        0,
        5,
        2,
      );
    }
  }
  // Layer foreground blades, reeds and flowers around an open central sightline.
  for (let i = 0; i < 66; i++) {
    const s = i % 2 ? -1 : 1;
    const z = pick(57),
      x = s * ((z > 0 ? 60 : 44) + rng.int(48));
    if (ice) {
      if (i % 4 === 0 || i % 5 === 0)
        mesh.blob([x, 0, z], [8, 3 + rng.int(5), 7], rng.pick([b.bark, b.leaf, b.floor]), 0.2, 6, 4);
      continue;
    }
    const h = jungle ? 10 + rng.int(19) : wet ? 8 + rng.int(22) : 4 + rng.int(10);
    const c = mix(b.leaf, b.bright, rng.int(9) / 10);
    if (jungle || forest) {
      for (let j = -2; j < 3; j++) leaf(x, 0, z, h, j * 0.48, c);
      if (i % 3 === 0)
        for (let j = 0; j < 4; j++) leaf(x, h * 0.62, z + 1, h * 0.5, j * 0.55 - 0.84, b.accent);
    } else {
      for (let j = -1; j <= 1; j++)
        mesh.tri([x + j, 0, z], [x + j + 1.6, 0, z + 0.5], [x + j * h * 0.22 + pick(3), h, z], c);
      if (wet && i % 4 === 1) mesh.blob([x, h, z], [1.25, 4, 1.1], b.bark, 0.15, 6, 4);
    }
  }
  for (let i = 0; i < 50; i++) {
    const x = pick(90),
      z = pick(47);
    if (wet) {
      if (Math.abs(x) > 50) {
        mesh.blob([x, 0.7, z], [5, 0.2, 4], b.leaf, 0, 7, 2);
        if (i % 3 === 0) {
          for (let j = -2; j < 3; j++) leaf(x, 1, z, 3, j * 0.6, b.accent);
          mesh.blob([x, 2.4, z + 1], [1, 1, 1], 0xffd858, 0, 5, 3);
        }
      }
    } else {
      const size = 1 + rng.int(4);
      mesh.blob([x, 0.24, z], [size, 0.4, size * 0.8], mix(b.floor, b.shade, 0.25), 0, 5, 2);
    }
  }
  // Sunlit dust, pollen and wind-blown snow at different depths.
  for (let i = 0; i < (ice ? 62 : jungle || forest ? 32 : 14); i++) {
    const z = -16 - rng.int(70),
      x = pick(91),
      y = pick(50) + 47;
    const r = 0.16 + rng.int(5) * 0.1;
    mesh.blob([x, y, z], [r, ice ? r : r * 0.67, r], ice ? -0xf3f8ff : -0xffedb0, 0, 4, 2);
  }
  return { mesh, sunX, sunY, dawn };
}
