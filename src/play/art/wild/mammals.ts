import { Mesh, add, sub, mul, mix, sides, type Point, pi } from './mesh';

const ink = 0x211b32,
  ivory = 0xfff0cc;
export type Pose = { turn: number; nod: number; step: number; lift: number; sway: number };

// A single carved plane on each cheek carries the brow. Its corners follow
// the skull through every turn, with no separate eyeballs or highlights.
export function head(
  m: Mesh,
  [x, y, z]: Point,
  [w, h, d]: Point,
  coat: number,
  brow: 'slit' | 'shadow',
  side = false,
  chin = coat,
) {
  const point = (i: number, height: number, radius: number): Point => {
    const a = (i * pi) / 5;
    return [x + Math.cos(a) * w * radius, y + height * h, z + Math.sin(a) * d * radius];
  };
  const ring = (height: number, radius: number) =>
    Array.from({ length: 10 }, (_, i) => point(i - 0.5, height, radius));
  const jaw = ring(-0.73, 0.72),
    cheek = ring(-0.24, 1),
    browLine = ring(0.4, 0.96),
    crown = ring(0.81, 0.67);
  m.fan(jaw, [x, y - h, z], chin);
  m.fan(crown, [x, y + h, z], coat);
  for (let i = 0; i < 10; i++) {
    const j = (i + 1) % 10;
    m.quad(jaw[i], jaw[j], cheek[j], cheek[i], chin);
    m.quad(cheek[i], cheek[j], browLine[j], browLine[i], coat);
    m.quad(browLine[i], browLine[j], crown[j], crown[i], coat);
  }

  for (const s of sides) {
    const at = (t: number, height: number): Point => {
      const i = side ? 1.5 : 0.5;
      // Follow the taper from cheek to brow, just above the face.
      const r = 1.012 - (height + 0.24) / 16;
      const a = point(s * i, height, r),
        b = point(s * (i + 1), height, r);
      return add(a, mul(sub(b, a), t));
    };
    if (brow === 'slit') {
      m.quad(at(0.12, 0.15), at(0.87, 0.17), at(0.78, 0.05), at(0.16, 0.04), mix(coat, ink, 0.84));
    } else {
      m.tri(at(0, 0.28), at(1, 0.26), at(0.5, 0.04), mix(coat, ink, 0.47));
      m.tri(at(1, 0.26), at(0.5, 0.04), at(0.87, -0.04), mix(coat, ink, 0.25));
    }
  }
}

// Broad, sparse blocks of colour keep the coat legible in a small print.
function patternedBody(m: Mesh, center: Point, radii: Point, kind: number, coat: number, pigment: number) {
  const [a, b, c] = radii;
  if (kind !== 5) m.blob(center, mul(radii, 0.987), (_, y) => (y < -0.54 * b ? ivory : coat), 0, 16, 8);
  for (const s of sides) {
    const point = (u: number, v: number): Point => [
      center[0] + a * Math.sin(u) * Math.cos(v),
      center[1] + b * Math.sin(v),
      center[2] + s * c * Math.cos(u) * Math.cos(v),
    ];
    if (kind === 5) {
      // Shape the flank itself into stripes, so there are no overlapping
      // surfaces to break up as the animal moves.
      const stripe = (i: number, j: number) => {
        const u = (i * pi) / 16,
          v = ((j - 4) * pi) / 8;
        const bend = Math.cos(u) * (0.19 * Math.sin(j * 0.72 + u * 3) + (i % 2 ? 0 : 0.02));
        return point(u + bend, v);
      };
      for (let i = -8; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const paint = i % 2 && j >= 2 ? pigment : coat;
          m.quad(stripe(i, j), stripe(i + 1, j), stripe(i + 1, j + 1), stripe(i, j + 1), paint);
        }
      continue;
    }
    const radius = kind === 1 ? 0.117 : 0.178;
    for (let j = -1; j <= 1; j++)
      for (let i = -2; i <= 2; i++) {
        const u = i * 0.48 + (j ? 0.11 : -0.11),
          v = 0.29 + j * 0.61 + 0.05 * Math.sin(i * 2);
        const rim = Array.from({ length: 6 }, (_, k) => {
          const t = (k * pi) / 3 + i;
          return point(u + Math.cos(t) * radius, v + Math.sin(t) * radius * 1.55);
        });
        m.fan(rim, point(u, v), pigment);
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
    size: Point = [46, 21 + 0.48 * p.sway, 17];
  if (zebra || giraffe) patternedBody(m, rump, size, kind, coat, dark);
  else {
    m.blob(rump, size, (_, y) => (y < -12 ? ivory : coat), 0, 10, 5);
    m.blob([-40, floor + 3, 0], [10, 13, 12], ivory, 0.28);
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
      m.tube([ankle, [x + shift + 1, 4, z], [x + shift + 2, 1, z]], [2.7, 3.6, 4.3], ink);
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
    for (let i = 1; i < (giraffe ? 6 : 4); i++) {
      const u = i / (giraffe ? 6 : 4),
        r = 18 - 10 * u;
      const x = 25 + (X - 25) * u,
        y = floor + 2 + (H - floor - 2) * u;
      if (zebra) m.blob([x, y, 0], [r + 2, 3.1, r + 0.7], ink, -0.55);
      else
        for (const s of sides)
          m.blob([x + ((i % 2) * 2 - 1) * 3, y, s * (r - 1.5)], [6.7, 6.4, 2.5], dark, (i % 2) * 0.48, 6, 4);
    }
  }
  m.joint(top, p.turn, p.nod, () => {
    head(m, [X + 5, H + 1, 0], [16, 13, 11], coat, 'slit', true);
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
    size: Point = [44, W + 2 + 0.6 * p.sway, W];
  if (cat) patternedBody(m, center, size, kind, fur, 0x4c2931);
  else m.blob(center, size, (_, y) => (y < -W * 0.53 && !bear ? chin : fur), 0, 10, 5);
  if (bear) m.blob([18, H + 7, 0], [25, 23, 23], fur, 0.1);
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
    m.blob([-68, H - 10, 4], [2.4, 4, 4], ink, 0.36);
  }
  const X = bear ? 43 : 39,
    Y = H + p.lift * 11 + (fox ? 10 : 5) + p.sway;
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
    head(m, [X, Y, 0], [h, h * 0.94, h], fur, bear ? 'shadow' : 'slit', false, bear ? fur : chin);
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
      if (cat) m.blob([X + 12, Y - 5, s * 6], [6, 4, 5], chin);
    }
  });
}

export function elephant(m: Mesh, p: Pose) {
  const coat = 0x8790ac,
    light = 0xa0abc0;
  m.blob([-8, 49, 0], [48, 33 + 0.7 * p.sway, 30], coat, 0.09, 10, 6);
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
    }
  m.joint([34, 59, 0], p.turn * 0.58, p.nod * 0.6, () => {
    head(m, [40, 56, 0], [25, 25, 22], light, 'shadow');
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
      });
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
    const tip: Point = [89 - p.lift * 6, 32 + p.lift * 21 + p.sway * 4, 6];
    m.tube(
      [[56, 54, 0], [63, 42, 0], [64, 21, 1], [76, 17 + p.lift * 6, 4], [86, 23 + p.lift * 10, 6], tip],
      [11, 9, 7, 6, 5, 4],
      light,
      10,
    );
  });
}

export function hare(m: Mesh, p: Pose) {
  const fur = 0xfffaf2;
  m.blob([-7, 24, 0], [34, 22 + 0.55 * p.sway, 18], fur, 0.12);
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
    head(m, [21, 42, 0], [17, 17, 15], fur, 'slit', true);
    m.blob([32, 39, 0], [11, 9, 9], fur);
    m.blob([42, 41, 0], [2, 2.2, 3], 0xae666d);
    for (const s of sides) {
      const root: Point = [15, 51, s * 6];
      m.joint(root, 0, 0.27 + p.lift * 0.4 + s * 0.22 + p.sway * 0.055, () => {
        m.blob([15, 73, s * 7], [6, 25, 5], fur);
        m.blob([18, 73, s * 8], [4, 18, 3.4], 0xffb6b5);
      });
    }
  });
}
