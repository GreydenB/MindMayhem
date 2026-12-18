import { Mesh, sides, type Point, pi } from './mesh';

const ink = 0x211b32,
  ivory = 0xfff0cc;
export type Pose = { turn: number; nod: number; step: number; lift: number; sway: number };
export function eye(m: Mesh, p: Point, r: number, s: number) {
  const [x, y, z] = p;
  m.blob(p, [r, r * 1.12, r * 0.79], ink, 0, 9, 5);
  m.blob([x + r * 0.35, y + r * 0.45, z + s * r * 0.56], [r * 0.32, r * 0.33, r * 0.3], 0xfff7dd, 0, 6, 4);
}

// Follow a curved flank with thin panels instead of floating flat decals.
function markings(m: Mesh, center: Point, radii: Point, kind: number, pigment: number) {
  const [a, b, c] = radii;
  const point = (u: number, v: number, k: number, offset = 1.008): Point => [
    center[0] + a * Math.sin(u) * Math.cos(v) * offset,
    center[1] + b * Math.sin(v) * offset,
    center[2] + k * c * Math.cos(u) * Math.cos(v) * offset,
  ];
  for (const s of sides) {
    if (kind === 5) {
      for (let i = -5; i <= 5; i++) {
        const u = i * 0.24;
        const line = (j: number, w: number) =>
          point(
            u +
              w * Math.min(1.1, (j + 1) / 3) +
              0.16 * Math.sin(j * 0.48 + u * 3) -
              0.15 * Math.max(0, -u) * Math.sin(j * 0.34),
            -0.91 + j * 0.204,
            s,
          );
        for (let j = 0; j < 12; j++)
          m.quad(line(j, -0.067), line(j, 0.067), line(j + 1, 0.067), line(j + 1, -0.067), ink);
      }
      continue;
    }
    const cat = kind === 1;
    for (let j = 0; j < (cat ? 6 : 4); j++)
      for (let i = -4; i <= 4; i++) {
        const u = i * 0.3 + (j % 2) * 0.14,
          v = -0.59 + j * (cat ? 0.318 : 0.49) + Math.sin(i * 54 + j * 23) * 0.05;
        const r = cat ? 0.09 : 0.143;
        const patch = (k: number, scale: number) => {
          const t = (k * pi) / 3 + 0.4 * Math.sin(j * 2 + i);
          return point(u + Math.cos(t) * r * scale, v + Math.sin(t) * r * 1.49 * scale, s);
        };
        for (let k = 0; k < 6; k++) {
          if (cat && k === (i + j + 6) % 6) continue;
          m.quad(
            patch(k, 1),
            patch(k + 1, 1),
            patch(k + 1, cat ? 0.53 : 0),
            patch(k, cat ? 0.53 : 0),
            pigment,
          );
        }
      }
  }
}

// Long-legged grazers. Split the hind legs at the hock and the front legs at the knee.
export function grazer(m: Mesh, kind: number, p: Pose) {
  const giraffe = kind === 3,
    zebra = kind === 5;
  const coat = giraffe ? 0xffbd58 : zebra ? 0xfdf1da : 0xc37341;
  const dark = giraffe ? 0xa74928 : zebra ? ink : 0x7c392c;
  const floor = giraffe ? 66 : zebra ? 48 : 54;
  const rump: Point = [-4, floor, 0],
    size: Point = [46, 21, 17];
  m.blob(rump, size, (_, y) => (y < -12 ? ivory : coat), 0, 18, 10);
  if (zebra || giraffe) markings(m, rump, size, kind, dark);
  else {
    m.blob([-40, floor + 3, 0], [10, 13, 12], ivory, 0.28);
    for (const s of sides)
      for (let i = 0; i < 7; i++)
        m.blob([-26 + i * 6, floor + 8 + (i % 2) * 3, s * (12 + i * 0.48)], [1.75, 1.3, 1.6], ivory, 0, 6, 3);
  }
  for (const s of sides)
    for (const fore of sides) {
      const x = fore * 28 - 4,
        z = s * 10;
      const shift = s * fore * p.step;
      const knee: Point = [x + (fore < 0 ? -5 : 1) + shift * 0.54, floor * 0.46, z];
      const ankle: Point = [x + shift, 8, z];
      m.blob([x, floor - 4, z], [fore < 0 ? 11 : 9, 16, 8], coat, 0.08 * fore);
      m.tube([[x, floor, z], knee, ankle], [8, giraffe ? 3.3 : 4, 2.6], coat, 8);
      m.blob(knee, [3.8, 4.7, 3.6], coat, 0, 7, 4);
      m.tube([ankle, [x + shift + 1, 4, z], [x + shift + 2, 1, z]], [2.7, 3.6, 4.3], ink);
      if (zebra)
        for (let i = 0; i < 4; i++) {
          const t = 0.26 + i * 0.18;
          const band = (a: number): Point => [x + (knee[0] - x) * a, floor * (1 - a * 0.54), z];
          m.tube([band(t), band(t + 0.085)], [8.6 - t * 4, 8.3 - t * 4], ink, 8);
        }
      if (giraffe)
        for (let i = 0; i < 3; i++) {
          const t = 0.16 + i * 0.17;
          m.blob(
            [x + (knee[0] - x) * t + (i % 2 ? -2 : 2), floor * (1 - t * 0.54), z + s * (7 - t * 4)],
            [4 - i * 0.6, 3.6, 2],
            dark,
            0.3 * fore,
            6,
            4,
          );
        }
    }
  const tail: Point = [-54 - p.lift * 5, floor - 23 + p.sway * 4, 5];
  m.tube([[-42, floor + 6, 0], [-50, floor, 1], tail], [3, 2.1, 1.6], dark);
  m.blob(tail, [3, 8, 3], giraffe || zebra ? ink : ivory, -0.4);
  const X = giraffe ? 59 : 45,
    H = floor + (giraffe ? 82 : zebra ? 29 : 36);
  const start: Point = [25, floor + 2, 0],
    top: Point = [X, H, 0];
  m.tube([start, top], [18, 8], coat, 10);
  if (giraffe || zebra) {
    m.tube(
      [
        [13, floor + 16, 0],
        [X - 10, H + 5, 0],
      ],
      [7, 4],
      dark,
    );
    for (let i = 1; i < (giraffe ? 8 : 6); i++) {
      const u = i / (giraffe ? 8 : 6),
        r = 18 - 10 * u;
      const x = 25 + (X - 25) * u,
        y = floor + 2 + (H - floor - 2) * u;
      if (zebra) m.blob([x, y, 0], [r + 2, 2.2, r + 0.7], ink, -0.55);
      else
        for (const s of sides)
          m.blob([x + ((i % 2) * 2 - 1) * 3, y, s * (r - 1.5)], [6, 5, 2.5], dark, (i % 2) * 0.48, 6, 4);
    }
  }
  m.joint(top, p.turn, p.nod, () => {
    m.blob([X + 5, H + 1, 0], [15, 12, 10], coat);
    m.tube(
      [
        [X + 9, H, 0],
        [X + 22, H - 7, 0],
      ],
      [10, 7],
      coat,
    );
    m.blob([X + 22, H - 7, 0], [8, 6.7, 7], zebra ? ink : giraffe ? 0xd48856 : 0x543139, -0.35);
    for (const s of sides) {
      eye(m, [X + 11, H + 3, s * 9], 2.65, s);
      m.blob([X + 27, H - 5, s * 4], [1.6, 1.35, 1.55], ink);
      const ear: Point = [X - 7, H + 16 + p.sway * 2, s * 14];
      m.tube([[X - 1, H + 6, s * 6], [X - 5, H + 13, s * 11], ear], [2.7, 4.3, 0.3], coat);
      m.blob([X - 3, H + 13, s * 11], [3, 5, 2], dark, 0.45);
      if (giraffe) {
        m.tube(
          [
            [X + 6, H + 8, s * 5],
            [X + 4, H + 19, s * 6],
          ],
          [2.6, 1.8],
          coat,
        );
        m.blob([X + 4, H + 19, s * 6], [3, 3, 3], dark);
      } else if (!zebra) {
        m.tube(
          [
            [X, H + 8, s * 5],
            [X - 8, H + 22, s * 9],
            [X - 16, H + 30, s * 18],
            [X - 14, H + 41, s * 24],
          ],
          [2.4, 2, 1.7, 0.25],
          0x663632,
        );
        m.tube(
          [
            [X - 8, H + 22, s * 9],
            [X - 4, H + 29, s * 13],
            [X + 1, H + 34, s * 14],
          ],
          [1.65, 1.2, 0.1],
          0x813f2c,
        );
        m.tube(
          [
            [X - 16, H + 30, s * 18],
            [X - 23, H + 39, s * 19],
          ],
          [1.55, 0.25],
          0x813f2c,
        );
      } else {
        for (let i = 0; i < 3; i++) m.blob([X - 3 + i * 3.6, H + 2, s * 8], [1.6, 9, 2.4], ink, 0.22);
      }
    }
  });
}

export function prowler(m: Mesh, kind: number, p: Pose) {
  const cat = kind === 1,
    fox = kind === 6 || kind === 13,
    polar = kind === 14 || kind === 13,
    bear = !fox && !cat;
  const fur = polar ? 0xfff9e8 : cat ? 0xee9c38 : fox ? 0xe66127 : 0x85462b;
  const shade = polar ? 0xc6d8e7 : cat ? 0x602e23 : fox ? 0x9e321b : 0x543031;
  const chin = polar ? 0xf2f9ff : bear ? 0xc9864b : ivory;
  const H = bear ? 41 : 34,
    W = bear ? 24 : fox ? 13 : 15;
  const center: Point = [-5, H, 0],
    size: Point = [44, W + 2, W];
  m.blob(center, size, (_, y) => (y < -W * 0.53 && !bear ? chin : fur), 0, 18, 10);
  if (cat) markings(m, center, size, kind, ink);
  if (bear) m.blob([18, H + 7, 0], [25, 23, 23], fur, 0.1, 12, 8);
  for (const s of sides)
    for (const fore of sides) {
      const x = fore * 26 - 5,
        z = s * W * 0.58,
        offset = s * fore * p.step;
      const foot = x + offset,
        thick = bear ? 9 : cat ? 5.2 : 4;
      const knee: Point = [x - fore * 3 + offset * 0.5, H * 0.5, z];
      const hip: Point = [x, H, z];
      m.blob(hip, [thick * 1.74, thick * 1.98, thick * 1.46], fur, -fore * 0.24);
      m.tube([hip, knee, [foot, 5, z]], [thick * 1.39, thick, thick * 0.78], fur);
      if (!polar && fox) m.tube([knee, [foot, 5, z]], [thick + 0.15, thick * 0.84], ink);
      if (cat)
        for (let i = 0; i < 3; i++)
          m.blob([x - fore * 3 + offset * 0.5 + i, 19 + i * 4, z + s * 5.5], [1.55, 1.7, 1.55], ink);
      m.blob([foot + 2, 4, z], [thick + 2, 4, thick * 0.9], polar ? fur : fox ? ink : shade);
    }
  const tail: Point = [-38, H + 4, 0];
  if (fox)
    m.joint(tail, 0, p.sway * 0.08, () => {
      const v = p.lift * 16;
      m.tube([tail, [-55, H - 7, 0], [-73, H - 9 + v * 0.5, 4], [-88, H + v, 5]], [6, 11, 13, 8], fur, 10);
      m.tube(
        [
          [-87, H + v, 5],
          [-97, H + 6 + v, 4],
          [-100, H + 12 + v, 6],
        ],
        [8.5, 4, 0.2],
        chin,
      );
    });
  if (cat) {
    const t: Point = [-81, H + 6 + p.lift * 16 + p.sway * 5, 7];
    m.tube([tail, [-56, H - 4, 2], [-71, H - 11, 5], [-83, H - 6, 6], t], [4, 3.5, 3, 3, 2.6], fur);
    m.blob(t, [3.2, 5, 3.4], ink);
    for (let j = 0; j < 3; j++) m.blob([-57 - j * 6, H - 4 - j * 3, 3 + j], [1.55, 4, 4], ink, 0.36);
  }
  const X = bear ? 43 : 39,
    Y = H + p.lift * 11 + (fox ? 10 : 5);
  m.tube(
    [
      [18, H, 0],
      [X, Y, 0],
    ],
    [W, bear ? 16 : 12],
    fur,
    10,
  );
  if (cat) m.blob([24, H + 3, 0], [17, 16, 15], fur);
  if (fox) m.blob([31, H + 1, 0], [11, 16, 14], chin, -0.15);
  m.joint([X - 6, Y, 0], p.turn + 0.16, p.nod, () => {
    const h = bear ? 18 : fox ? 15 : 16;
    m.blob([X, Y, 0], [h, h * 0.93, h], (_, y) => (!bear && y < -4 ? chin : fur));
    m.tube(
      [
        [X + 7, Y - 2, 0],
        [X + (fox ? 22 : cat ? 15 : 18), Y - 5, 0],
      ],
      [10, fox ? 4 : 7],
      chin,
      9,
    );
    m.blob([X + (fox ? 23 : cat ? 17 : 20), Y - 3, 0], [4, 3.1, fox ? 4 : 5], ink);
    for (const s of sides) {
      if (fox) {
        const apex: Point = [X - 7, Y + 26 + p.sway * 2, s * 14];
        m.fan(
          [[X - 13, Y + 5, s * 7], [X - 4, Y + 6, s * 14], [X + 7, Y + 7, s * 7], apex],
          [X - 7, Y + 13, s * 14],
          fur,
        );
        m.tri(
          [X - 3, Y + 21, s * 13],
          [X + 5, Y + 10, s * 7],
          [X - 4, Y + 8, s * 14],
          polar ? 0xb17d8d : ink,
        );
        m.tri([X - 13, Y + 5, s * 7], [X + 7, Y + 7, s * 7], apex, fur);
      } else {
        m.blob([X - 5, Y + h * 0.73, s * h * 0.63], [5.4, 6, 5.4], fur);
        m.blob([X - 2, Y + h * 0.75, s * h * 0.66], [3.8, 4.4, 3.6], polar ? 0xb79194 : ink);
      }
      if (cat) {
        m.blob([X + 12, Y - 5, s * 6], [6, 4, 5], chin);
        for (let i = 0; i < 3; i++)
          m.blob([X + 15 + (i % 2), Y - 6 + i, s * (9 + i * 0.3)], [0.65, 0.65, 0.65], ink, 0, 5, 3);
      }
      eye(m, [X + h * 0.78, Y + 2, s * h * 0.61], bear ? 2.2 : 2.35, s);
      if (cat)
        for (let i = 0; i < 6; i++)
          m.blob(
            [X - 4 + (i % 3) * 4, Y - 2 + Math.floor(i / 3) * 6, s * 15.6],
            [1.45, 1.65, 1.1],
            ink,
            0,
            6,
            3,
          );
    }
  });
}

export function elephant(m: Mesh, p: Pose) {
  const coat = 0x8790ac,
    light = 0xa0abc0;
  m.blob([-8, 49, 0], [48, 33, 30], coat, 0.09, 14, 8);
  m.tube(
    [
      [-46, 57, 0],
      [-58, 41, 1],
      [-61, 18 + p.sway * 6, 3],
    ],
    [3.4, 1.6, 1.2],
    coat,
  );
  m.blob([-61, 18 + p.sway * 6, 3], [2, 5, 2], ink);
  for (const s of sides)
    for (const f of sides) {
      const x = f * 28 - 6,
        z = s * 16,
        x2 = x + p.step * f * s;
      m.blob([x, 47, z], [14, 19, 13], coat);
      m.tube(
        [
          [x, 48, z],
          [x2, 10, z],
          [x2, 1, z],
        ],
        [12, 8, 9.5],
        coat,
        9,
      );
      for (let i = -1; i <= 1; i++) m.blob([x2 + 7, 3, z + i * 4], [2.7, 2.9, 2.9], 0xd5c8b6);
    }
  m.joint([34, 59, 0], p.turn * 0.58, p.nod * 0.6, () => {
    m.blob([40, 57, 0], [24, 25, 21], light, -0.23);
    for (const s of sides) {
      m.joint([38, 64, s * 12], p.sway * 0.08 * s, 0, () => {
        const rim: Point[] = [
          [34, 80, s * 11],
          [18, 86, s * 27],
          [6, 69, s * 35],
          [16, 48, s * 40],
          [26, 37, s * 30],
          [36, 48, s * 21],
        ];
        m.fan(rim, [41, 66, s * 33], 0x727999);
        m.fan(rim, [13, 62, s * 26], light);
        m.fan(
          [
            [34, 71, s * 34],
            [21, 80, s * 31],
            [12, 68, s * 36],
            [19, 51, s * 40],
            [30, 50, s * 32],
          ],
          [31, 63, s * 37],
          0x997f93,
        );
      });
      eye(m, [56, 56, s * 15.3], 2.55, s);
      m.tube(
        [
          [54, 45, s * 11],
          [66, 36, s * 13],
          [77, 34, s * 14],
          [86, 39, s * 14],
        ],
        [4.7, 3.2, 2, 0.15],
        ivory,
      );
    }
    const tip: Point = [84, 27 + p.lift * 25 + p.sway * 6, 6];
    m.tube(
      [[56, 54, 0], [63, 42, 0], [64, 21, 1], [76, 17 + p.lift * 6, 4], [86, 23 + p.lift * 10, 6], tip],
      [11, 9, 7, 6, 5, 4],
      light,
      10,
    );
    m.blob(tip, [4.4, 3, 4.4], coat);
  });
}

export function hare(m: Mesh, p: Pose) {
  const fur = 0xfffaf2;
  m.blob([-7, 24, 0], [34, 22, 18], fur, 0.12);
  m.blob([-27, 21, 0], [21, 21, 17], 0xeceff7);
  m.blob([-46, 20, 0], [8, 9, 8], fur);
  for (const s of sides) {
    m.blob([-16, 6, s * 12], [19, 6, 6], fur);
    m.tube(
      [
        [14, 27, s * 8],
        [23, 6, s * 10],
      ],
      [7, 4],
      fur,
    );
    m.blob([26, 4, s * 10], [10, 4, 5], fur);
  }
  m.joint([20, 40, 0], p.turn, p.nod, () => {
    m.blob([21, 42, 0], [17, 16, 15], fur);
    m.blob([32, 39, 0], [11, 9, 9], fur);
    m.blob([42, 41, 0], [2, 2.2, 3], 0xae666d);
    for (const s of sides) {
      const root: Point = [15, 51, s * 6];
      m.joint(root, 0, 0.27 + p.lift * 0.4 + s * 0.22 + p.sway * 0.055, () => {
        m.blob([15, 73, s * 7], [6, 25, 5], (x, y) => (y > 17 ? 0x41486b : fur));
        m.blob([18, 73, s * 8], [4, 18, 3.4], 0xffb6b5);
      });
      eye(m, [29, 46, s * 12], 3, s);
    }
  });
}
