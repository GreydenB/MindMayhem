import type { Plot } from '../../rules/Parallax.js';
import { Model, gold, ivory, dark, timber, roofs, snow } from './model';
import { pi, sides, type Point } from '../wild/mesh';

const pane = 0x243f68,
  slate = 0x425273;
function windowPane(m: Model, x: number, y: number, z: number, trim: number, glass = pane) {
  m.box(x, y, z, 0.58, 0.76, 0.1, timber);
  m.box(x, y + 0.065, z + 0.04, 0.46, 0.62, 0.06, glass);
  m.box(x, y + 0.38, z + 0.09, 0.49, 0.05, 0.03, ivory);
  m.box(x, y + 0.05, z + 0.09, 0.045, 0.63, 0.03, ivory);
  m.box(x, y - 0.04, z + 0.04, 0.77, 0.09, 0.18, trim);
  for (const s of sides) m.box(x + s * 0.37, y + 0.07, z, 0.14, 0.63, 0.08, trim);
}
function door(m: Model, z: number, trim: number) {
  m.box(0, 0, z, 0.92, 1.45, 0.16, timber);
  m.box(0, 0, z + 0.08, 0.71, 1.34, 0.1, trim);
  for (const s of sides) m.box(s * 0.23, 0.06, z + 0.14, 0.05, 1.21, 0.03, timber);
  m.box(0, 0.88, z + 0.15, 0.37, 0.3, 0.03, -gold);
  m.box(0.18, 0.5, z + 0.18, 0.09, 0.09, 0.09, gold);
  m.box(0, 0.01, z + 0.28, 1.18, 0.11, 0.62, 0xbd9e85);
}
function gable(m: Model, y: number, w: number, h: number, d: number, roof: number, winter: boolean) {
  for (const s of sides) {
    const z = d * 0.5 * s;
    m.tri([-w / 2, y, z], [w / 2, y, z], [0, y + h, z], ivory);
    m.box(0, y, z, 0.12, h, 0.09, timber);
    const edge = w * 0.5 * s;
    for (const sign of sides) {
      const front = (d / 2 + 0.24) * sign;
      m.quad(
        [0, y + h, front],
        [edge + s * 0.24, y - 0.22, front],
        [edge + s * 0.24, y - 0.39, front],
        [0, y + h - 0.17, front],
        timber,
      );
    }
    const front = (d / 2 + 0.24) * s;
    m.quad(
      [0, y + h, front],
      [edge + s * 0.24, y - 0.22, front],
      [edge + s * 0.24, y - 0.22, -front],
      [0, y + h, -front],
      winter ? snow : roof,
    );
    if (winter) {
      const ridge = (t: number, f: number): Point => [
        (edge + s * 0.24) * t,
        y + h + 0.025 - (h + 0.22) * t,
        front * f,
      ];
      m.quad(ridge(0.76, 1), ridge(1, 1), ridge(1, -1), ridge(0.76, -1), roof);
    }
    m.box(edge + s * 0.23, y - 0.41, 0, 0.16, 0.2, d + 0.5, roof);
    for (let j = 1; j < 4; j++) {
      const t = j * 0.23;
      m.box(
        (edge + s * 0.24) * t,
        y + h - (h + 0.22) * t,
        0,
        0.06,
        0.044,
        d + 0.43,
        winter ? 0xd8e6ff : roof,
      );
    }
  }
  m.box(0, y + h - 0.03, 0, 0.17, 0.15, d + 0.56, winter ? snow : roof);
}

function cottage(m: Model, plot: Plot, theme: number) {
  const roof = roofs[plot.roof],
    winter = theme === 2,
    coastal = theme === 1,
    chapel = plot.kind === 'chapel';
  const trim = winter ? roof : coastal ? 0x286ca0 : timber;
  const glass = winter ? -0xffcf61 : pane;
  const wall = theme === 3 ? 0xf2b36f : coastal ? 0xfffbdd : 0xffdfa5;
  const balcony = plot.roof % 2 === 1 && !chapel;
  const h = chapel ? 3.25 : balcony ? 3.46 : 2.55,
    w = 3.25,
    d = 2.72;
  m.box(0, 0, 0, w, h, d, wall);
  m.box(0, 0.04, 0, w + 0.14, 0.32, d + 0.12, slate);
  m.box(0, h - 0.25, 0, w + 0.17, 0.19, d + 0.17, trim);
  for (const s of sides) {
    for (const k of sides) m.box(s * 1.59, 0.28, k * 1.34, 0.155, h - 0.26, 0.15, trim);
    windowPane(m, s * 1.05, 0.93, 1.38, roof, glass);
    m.at(s * 1.64, 0, 0, (s * pi) / 2, 1, () => {
      for (const x of [-0.65, 0.65]) windowPane(m, x, 0.87, 0, roof);
    });
    if (!chapel) {
      m.box(1.03 * s, 0.72, 1.5, 0.76, 0.18, 0.24, timber);
      for (let j = -1; j <= 1; j++)
        m.box(1.03 * s + j * 0.2, 0.88, 1.54, 0.16, 0.15, 0.14, j === 0 ? 0xff5361 : gold);
    }
  }
  if (theme === 0 || theme === 3) {
    // Half-timbered gables and carved braces below the eaves.
    for (const s of sides) {
      m.tube(
        [
          [s * 1.5, h - 0.84, 1.42],
          [s * 0.85, h - 0.23, 1.42],
        ],
        [0.074, 0.08],
        timber,
        4,
      );
      for (let j = 1; j < 3; j++) m.box(s * j * 0.42, h, 1.37, 0.075, 1.39 - j * 0.37, 0.07, timber);
    }
  }
  door(m, 1.4, roof);
  gable(m, h, w, 1.39, d, roof, winter);
  windowPane(m, 0, h - 0.35, 1.43, roof, glass);
  if (chapel) {
    m.round(0, h + 1, 0, 0.58, 0.58, 1.38, ivory, 8);
    m.round(0, h + 2.32, 0, 0.82, 0, 1.75, slate, 8);
    m.blob([0, h + 4.09, 0], [0.15, 0.15, 0.15], gold, 0, 5, 3);
  } else {
    if (balcony) {
      m.box(0, 2.04, 1.58, 3.47, 0.18, 0.64, timber);
      for (const s of sides) windowPane(m, s * 0.91, 2.32, 1.38, roof, glass);
      for (let j = -5; j <= 5; j++) m.box(0.3 * j, 2.15, 1.86, 0.09, 0.49, 0.09, trim);
      m.box(0, 2.64, 1.86, 3.33, 0.1, 0.1, timber);
    }
    m.box(0.86, h + 0.3, -0.56, 0.5, 1.32, 0.57, 0xa95044);
    m.box(0.86, h + 1.54, -0.56, 0.61, 0.18, 0.66, winter ? snow : ivory);
    if (winter) {
      for (let k = 0; k < 3; k++) {
        const r = 0.14 + k * 0.084;
        m.blob([0.86 - k * k * 0.2, h + 1.94 + k * 0.55, -0.56], [r * 1.3, r, r], -0xfff8f6, 0, 6, 3);
      }
    }
    for (let i = -2; i <= 2; i++) {
      m.box(i * 0.295, 1.76, 1.74, 0.296, 0.14, 0.75, i % 2 ? ivory : roof);
      m.box(i * 0.295, 1.58, 2.08, 0.296, 0.2, 0.07, i % 2 ? ivory : roof);
    }
  }
}

function mill(m: Model, beacon: boolean, winter: boolean) {
  m.round(0, 0, 0, 1.58, 1.04, 4.4, ivory, 12);
  for (let j = 0; j < (beacon ? 3 : 1); j++)
    m.round(0, 0.25 + j * 1.48, 0, 1.59 - j * 0.18, 1.51 - j * 0.18, 0.62, beacon ? 0xdd3a39 : timber, 12);
  m.round(0, 4.25, 0, 1.32, 1.38, 0.23, timber, 12);
  door(m, 1.49, beacon ? pane : 0xb74a37);
  if (beacon) {
    m.round(0, 4.44, 0, 0.91, 0.91, 1.08, -0xffdd73, 10);
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4;
      m.box(Math.cos(a) * 0.94, 4.44, Math.sin(a) * 0.94, 0.11, 1.12, 0.11, dark);
    }
    m.round(0, 5.48, 0, 1.26, 0, 1.16, 0xd43444);
    m.round(0, 6.54, 0, 0.13, 0.13, 0.45, gold);
    return;
  }
  m.round(0, 4.42, 0, 1.55, 0, 1.65, winter ? snow : 0xc33f35, 12);
  for (const s of sides) windowPane(m, s * 0.72, 1.7, 1.14, 0xb94a35);
  // Four linen sails on the same axle, visible in profile and from above.
  for (let i = 0; i < 4; i++) {
    const a = (i * pi) / 2 + 0.56;
    const p = (u: number, v: number, z: number): Point => [
      u * Math.cos(a) - v * Math.sin(a),
      3.93 + v * Math.cos(a) + u * Math.sin(a),
      z,
    ];
    m.tube([p(0, 0, 1.72), p(2.49, 0, 1.72)], [0.115, 0.072], timber, 5);
    m.quad(p(0.52, 0.03, 1.71), p(2.48, 0.03, 1.71), p(2.48, 0.71, 1.71), p(0.52, 0.34, 1.71), 0xfff0ad);
    for (const u of [0.55, 1.45, 2.44])
      m.tube([p(u, 0, 1.73), p(u, 0.25 + 0.19 * u, 1.73)], [0.035, 0.035], timber, 4);
  }
  m.tube(
    [
      [0, 3.93, 0.65],
      [0, 3.93, 1.97],
    ],
    [0.29, 0.34],
    dark,
  );
  m.blob([0, 3.93, 2], [0.24, 0.24, 0.19], gold, 0, 7, 4);
}
function tower(m: Model, color: number, winter: boolean) {
  m.box(0, 0, 0, 2.8, 4.6, 2.8, 0xf2bd82);
  m.box(0, 0.1, 0, 3, 0.45, 3, slate);
  m.box(0, 2.64, 0, 3.09, 0.27, 3.09, timber);
  m.box(0, 4.46, 0, 3.35, 0.28, 3.35, color);
  m.round(0, 4.74, 0, 2.36, 0.36, 1.99, winter ? snow : color, 4);
  for (let i = 0; i < 4; i++)
    m.at(0, 0, 0, (i * pi) / 2, 1, () => {
      m.box(-1.37, 0.24, 1.37, 0.18, 4.26, 0.18, timber);
      m.tube(
        [
          [0, 3.67, 1.4],
          [0, 3.67, 1.53],
        ],
        [0.72, 0.72],
        dark,
        12,
      );
      m.tube(
        [
          [0, 3.67, 1.53],
          [0, 3.67, 1.56],
        ],
        [0.6, 0.6],
        -ivory,
        12,
      );
      m.box(0, 3.62, 1.58, 0.09, 0.5, 0.05, dark);
      m.box(0.14, 3.62, 1.58, 0.34, 0.1, 0.05, dark);
      if (i === 0) door(m, 1.46, color);
      else windowPane(m, 0, 1.16, 1.43, color);
    });
  m.box(0, 6.61, 0, 0.09, 1.14, 0.09, timber);
  m.tri([0, 7.71, 0], [1.16, 7.44, 0], [0, 7.18, 0], -0xff684d);
}
export function building(m: Model, plot: Plot, theme: number) {
  m.at(plot.x, 0, plot.z, plot.yaw, 1, () => {
    if (plot.kind === 'mill' || plot.kind === 'beacon') mill(m, plot.kind === 'beacon', theme === 2);
    else if (plot.kind === 'clock') tower(m, theme === 3 ? 0xb84d49 : 0x257e97, theme === 2);
    else cottage(m, plot, theme);
  });
}
