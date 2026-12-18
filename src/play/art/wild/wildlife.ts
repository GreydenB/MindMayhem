import { Mesh, sides, type Point } from './mesh';
import { grazer, prowler, elephant, hare, eye, type Pose } from './mammals';

const midnight = 0x18203a,
  cream = 0xfff0bd;
function branch(m: Mesh, y: number) {
  m.tube(
    [
      [-225, y + 15, -2],
      [-57, y - 2, 1],
      [17, y, 0],
      [225, y + 18, 0],
    ],
    [10, 8, 7, 4],
    0x683234,
    8,
  );
  m.tube(
    [
      [-66, y + 1, 0],
      [-91, y + 15, 4],
      [-95, y + 29, 1],
    ],
    [4, 2, 0.3],
    0xa55932,
  );
  for (let i = 0; i < 7; i++) {
    const x = -95 + i * 4,
      h = y + 26 - i * 3;
    m.blob([x - 5, h, 3], [12, 4, 5], i % 2 ? 0x7cac47 : 0x147555, 0.56, 6, 3);
  }
  for (let i = 0; i < 5; i++) m.blob([-66 + i * 4, y + 9 - (i % 2) * 4, 5], [3.3, 3.7, 3], 0xf35a34);
}
function toucan(m: Mesh, p: Pose) {
  branch(m, 0);
  m.tube(
    [
      [-11, 29, 0],
      [-55, 11, 0],
      [-76, 8, -2],
    ],
    [15, 8, 4],
    midnight,
  );
  for (const s of sides) {
    m.tube(
      [
        [0, 26, s * 7],
        [-4, 11, s * 7],
        [5, 7, s * 7],
      ],
      [3, 2.4, 2],
      0x69bacc,
    );
    for (let k = 0; k < 3; k++)
      m.tube(
        [
          [-4, 9, s * (6 + k * 2)],
          [7, 5, s * (6 + k * 2)],
        ],
        [1.6, 0.6],
        0x559bad,
      );
  }
  m.blob([-7, 39, 0], [33, 19 + 0.45 * p.sway, 18], midnight, 0.77);
  m.blob([5, 35, 0], [17, 14, 15], 0xe34c38);
  m.blob([9, 50, 0], [18, 23, 19], cream, 0.4);
  for (const s of sides) {
    m.blob([-12, 37, s * 11], [28, 12, 11], 0x182a48, 0.53);
    for (let i = 0; i < 4; i++)
      m.blob([-23 + i * 5, 36 + i * 2, s * 19], [16, 4, 3], i % 2 ? 0x344167 : 0x243559, 0.58, 8, 4);
  }
  m.joint([6, 62, 0], p.turn * 0.58, 0.08 + p.nod + p.sway * 0.055, () => {
    m.blob([9, 65, 0], [22, 21, 20], midnight);
    m.blob([18, 61, 0], [15, 16, 18], cream, 0.3);
    const bill: Point[] = [
      [22, 67, 0],
      [41, 71, 0],
      [59, 71, 0],
      [76, 68, 0],
      [86, 62, 0],
      [88, 55, 0],
    ];
    m.tube(bill, [11, 14, 12, 9, 5, 0.8], 0xffb024, 10);
    m.tube(
      [
        [23, 60, 0],
        [51, 60, 0],
        [72, 62, 0],
        [83, 61, 0],
      ],
      [7, 6, 4, 0.5],
      0xf36d22,
      9,
    );
    m.tube(
      [
        [72, 69, 0],
        [80, 66, 0],
        [87, 61, 0],
        [88, 54, 0],
      ],
      [10, 8.5, 5.8, 0.6],
      midnight,
      10,
    );
    m.tube(
      [
        [21, 66, 0],
        [27, 67, 0],
      ],
      [13, 13.6],
      midnight,
    );
    for (const s of sides) {
      m.blob([14, 67, s * 16], [9, 9, 5], 0xff991c);
      m.blob([15, 68, s * 19], [6, 6, 3], 0x50cde1);
      eye(m, [16, 68, s * 20], 4.2, s);
    }
  });
}
function sloth(m: Mesh, p: Pose) {
  branch(m, 72);
  m.blob([-9, 38, 0], [39, 24 + 0.65 * p.sway, 22], 0xaf8152, -0.24, 12, 7);
  for (const s of sides)
    for (const f of sides) {
      const x = f * 29 - 6,
        z = s * 10;
      const paw: Point = [x + f * (14 + p.step * 0.32), 78, z * 0.38];
      m.tube([[x, 38, z], [x + f * 17, 49, z * 1.5], paw], [12, 9, 5], s === 1 ? 0x79523f : 0x543949);
      for (let i = -1; i <= 1; i++)
        m.tube(
          [
            [paw[0] + i * 3, 74, paw[2]],
            [paw[0] + i * 3, 81, 0],
            [paw[0] + i * 3, 76, -paw[2]],
          ],
          [2, 1.4, 0.2],
          cream,
        );
    }
  m.joint([12, 36, 9], 0.82 + p.turn * 0.4, p.nod * 0.7 + p.sway * 0.08, () => {
    m.blob([20, 36, 9], [21, 21, 21], 0x795142);
    m.blob([28, 38, 9], [15, 17, 18], 0xfde6b4);
    for (const s of sides) {
      m.blob([38, 39, 9 + s * 9], [4, 5, 8], 0x6a4338, 0, 9, 5);
      eye(m, [41, 41, 9 + s * 7], 2.65, s);
    }
    m.blob([44, 36, 9], [3.6, 3, 4], midnight);
    m.tube(
      [
        [41, 33, 3],
        [42, 31, 9],
        [41, 33, 15],
      ],
      [0.55, 1, 0.55],
      midnight,
      5,
    );
  });
}
function wader(m: Mesh, p: Pose, pink: boolean) {
  const body = pink ? 0xff887e : 0x8aa8c2,
    light = pink ? 0xffc4ae : 0xf0f1ed;
  for (const s of sides) {
    const z = s * 6,
      rest = pink && s === -1 && p.step < 5;
    const knee: Point = [rest ? 18 : -6 + s * p.step, rest ? 30 : 24, z];
    const foot: Point = [rest ? -20 : 3 + s * p.step * 1.6, rest ? 43 : -2, z];
    m.tube([[-2, 52, z], knee, foot], [2.3, 1.5, 1.4], pink ? 0xce4a4b : 0xc68633);
    m.blob(knee, [2, 2.2, 2.1], pink ? 0xb84e58 : 0xa57736);
  }
  m.blob([-7, 54, 0], [31, 15, 15], body, 0.08, 12);
  m.tube(
    [
      [-15, 58, 0],
      [-43, 53, 0],
    ],
    [12, 1],
    midnight,
  );
  for (const s of sides) {
    m.blob([-12, 57, s * 8], [26, 11, 10], pink ? 0xf6586b : 0x577795, 0.14);
    for (let i = 0; i < 5; i++)
      m.blob(
        [-28 + i * 6, 58 + (i % 2) * 3, s * 15],
        [11, 4, 3],
        i % 2 ? body : pink ? 0xffb699 : 0xadc1ca,
        0.36,
        7,
        4,
      );
  }
  const top = 100 + p.lift * 17 + p.sway * 2;
  const bend = p.lift * 8;
  const neck: Point[] = [
    [14, 55, 0],
    [27, 67, 0],
    [28, 76, 0],
    [18 - bend * 0.5, top - 17, 2],
    [17 - bend, top - 9, 1],
    [20 - bend, top - 2, 0],
    [27, top, 0],
  ];
  m.tube(neck, [10, 7, 5, 4.9, 5, 5, 5.4], light, 10);
  m.joint([23, top, 0], p.turn * 0.72, p.nod, () => {
    m.blob([28, top, 0], [10, 8.6, 8.7], light);
    if (pink) {
      m.tube(
        [
          [33, top - 1, 0],
          [44, top - 5, 0],
          [48, top - 11, 0],
        ],
        [6.2, 5, 4],
        0xff8170,
      );
      m.tube(
        [
          [44, top - 5, 0],
          [48, top - 12, 0],
          [46, top - 19, 0],
        ],
        [5.5, 4, 0.6],
        midnight,
      );
    } else {
      m.tube(
        [
          [34, top, 0],
          [66, top - 5, 0],
        ],
        [5, 0.18],
        0xffb23b,
      );
      m.tube(
        [
          [29, top + 4, 0],
          [19, top + 6, 0],
          [1, top + 3, 0],
        ],
        [4, 3, 0.35],
        midnight,
      );
    }
    for (const s of sides) {
      m.blob([31, top + 1, s * 7.5], [3.2, 3.2, 1.6], pink ? cream : 0xffb448);
      eye(m, [32, top + 1, s * 8], 1.95, s);
    }
  });
}
function alligator(m: Mesh, p: Pose) {
  const green = 0x638150,
    scute = 0x354c35;
  m.blob([-5, 9, 0], [51, 14, 19], green, 0, 14);
  m.tube(
    [
      [-32, 9, 0],
      [-60, 9, -4],
      [-89, 7, -16],
      [-104, 6, -31 + p.sway * 3],
      [-107, 4, -46 + p.sway * 5],
    ],
    [15, 11, 7, 4, 0.3],
    green,
    10,
  );
  for (const s of sides) {
    for (let i = -7; i <= 4; i++) {
      const h = 23 - i * i * 0.23;
      m.tube(
        [
          [i * 8 - 7, h - 4, s * 6],
          [i * 8 - 8, h + 3, s * 6],
        ],
        [5, 0.45],
        scute,
        4,
      );
    }
    for (const f of sides) {
      const x = f * 28;
      m.tube(
        [
          [x, 11, s * 12],
          [x - f * 6, 10, s * 23],
          [x + 3, 2, s * 25],
        ],
        [7, 5, 3.5],
        green,
      );
      m.blob([x + 6, 1, s * 25], [8, 2.7, 4], green);
    }
  }
  m.joint([32, 10, 0], p.turn * 0.6, 0.06 + p.sway * 0.025, () => {
    m.blob([47, 11, 0], [21, 12, 16], green);
    m.tube(
      [
        [47, 8, 0],
        [76, 7, 0],
        [90, 8, 0],
      ],
      [13, 9, 7],
      0xb3b373,
      10,
    );
    m.blob([68, 11, 0], [26, 4, 12], scute);
    m.blob([69, 15, 0], [26, 6, 13], green);
    for (const s of sides) {
      m.blob([53, 20, s * 10], [8, 6, 6], scute);
      m.blob([56, 21, s * 14], [3, 3, 2.6], 0xf3bf4c);
      eye(m, [57, 21, s * 15.5], 1.8, s);
      m.blob([86, 18, s * 5], [3, 2, 2], scute);
      for (let i = 0; i < 8; i++)
        m.tube(
          [
            [57 + i * 4, 15, s * (13 - i * 0.54)],
            [57 + i * 4, 10, s * (13 - i * 0.54)],
          ],
          [1.8, 0.2],
          cream,
          5,
        );
    }
  });
}
export function animal(id: number, pose: Pose) {
  const m = new Mesh();
  switch (id) {
    case 0:
      toucan(m, pose);
      break;
    case 2:
      sloth(m, pose);
      break;
    case 3:
    case 5:
    case 7:
      grazer(m, id, pose);
      break;
    case 4:
      elephant(m, pose);
      break;
    case 9:
    case 10:
      wader(m, pose, id === 9);
      break;
    case 11:
      alligator(m, pose);
      break;
    case 12:
      hare(m, pose);
      break;
    default:
      prowler(m, id, pose);
  }
  return m;
}
