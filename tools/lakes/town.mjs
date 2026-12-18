// Stone and timber buildings for the game landscapes. The local front faces +Z.
import { PI, cos, sin, tint, mix } from './mesh.mjs';
import { vault, pennant, turret, windmill, beacon, lancet } from './architecture.mjs';

const stone = 'f5d9b2',
  chalk = 'ffe8c3',
  plinth = 'b18b79',
  oak = '714036',
  wood = '663442';
const glass = { rgb: 'ffca65', emission: 1 };
const snow = 'e4f1ff';

// The roof extends beyond the gable at both ends. Snow sits on each pitch,
// leaving the tile edges exposed under the eaves.
function gable(m, t, w, d, eave, rise, paint, tiles) {
  const top = eave + rise;
  m.box(paint, 0, 0, 0, w, eave, d);
  m.box(plinth, 0, -0.13, 0, w + 0.15, 0.44, d + 0.15);
  m.section(paint, 0, d, [
    [-w / 2, eave],
    [0, top],
    [w / 2, eave],
  ]);
  const lip = w / 2 + 0.32,
    y = eave - (0.64 * rise) / w;
  for (const s of [-1, 1]) {
    const slope = (paint, lo, hi, extra) =>
      m.section(paint, 0, d + 0.56 + extra, [
        [s * lip, y + lo],
        [0, top + lo],
        [0, top + hi],
        [s * lip, y + hi],
      ]);
    slope(tint(tiles, 0.67), -0.05, 0.095, 0);
    slope(tiles, 0.095, 0.265, 0.07);
    if (t.snow) slope(snow, 0.265, 0.48, 0.14);
  }
  m.box(t.snow ? snow : mix(tiles, stone, 0.2), 0, top + 0.19, 0, 0.21, t.snow ? 0.36 : 0.15, d + 0.72);
}
function pane(m, x, y, z, w, h, light) {
  m.box(wood, x, y, z, w, h, 0.095);
  m.box(light, x, y + 0.075, z + 0.06, w - 0.15, h - 0.15, 0.048);
  m.box(wood, x, y + 0.06, z + 0.099, 0.05, h - 0.11, 0.04);
  m.box(plinth, x, y - 0.07, z + 0.03, w + 0.18, 0.105, 0.23);
}
export function cottage(m, t, rand) {
  const w = rand(3.24, 4.1),
    d = rand(3.73, 4.26),
    wall = rand(2.54, 3.36),
    ridge = wall + w * 0.43;
  const roof = rand() < 0.4 ? t.roof : rand() < 0.52 ? '9c5142' : '62526a';
  const plaster = rand() < 0.56 ? stone : 'dfab7c';
  const frame = rand() < 0.48;
  gable(m, t, w, d, wall, w * 0.43, plaster, roof);
  const z = d / 2,
    light = t.night || rand() < 0.62 ? glass : 'b07951';
  if (frame) {
    m.box(oak, 0, wall - 0.23, 0, w + 0.09, 0.16, d + 0.1);
    for (const s of [-1, 1]) m.box(oak, s * (w / 2 - 0.11), 0.26, z, 0.16, wall - 0.46, 0.13);
    for (const x of [-0.28, 0.28]) m.box(oak, x * w, wall - 0.11, z, 0.12, 0.28 * w, 0.11);
  }
  m.box(wood, -w * 0.17, 0.04, z, 1, 1.97, 0.13);
  m.box(oak, -w * 0.17, 0.04, z + 0.07, 0.76, 1.84, 0.065);
  pane(m, w * 0.226, 0.97, z, 0.75, 0.94, light);
  pane(m, 0, wall + 0.04, z, 0.6, 0.77, glass);
  for (const side of [-90, 90])
    for (const x of [-0.239, 0.239]) pane(m.group(0, 0, 0, side), x * d, 0.97, w / 2, 0.69, 0.96, light);
  m.box(plinth, -w * 0.27, ridge - w * 0.27, -d * 0.22, 0.51, w * 0.27 + 0.69, 0.56);
  m.box(t.snow ? snow : oak, -w * 0.27, ridge + 0.69, -d * 0.22, 0.69, 0.17, 0.72);
}

function steeple(m, t, h, w) {
  m.box(stone, 0, 0, 0, w, h, w);
  m.box(plinth, 0, -0.06, 0, w + 0.19, 0.43, w + 0.19);
  m.box(chalk, 0, h - 2.96, 0, w + 0.21, 0.18, w + 0.21);
  for (const a of [0, 90, 180, 270]) {
    const side = m.group(0, 0, 0, a);
    for (const x of [-0.18, 0.18]) lancet(side, x * w, h - 2.57, w / 2, 0.69, 2.14);
    side.box(wood, 0, h * 0.47, w / 2, 0.21, 1.19, 0.055);
  }
  m.box(chalk, 0, h - 0.19, 0, w + 0.3, 0.26, w + 0.3);
  m.box(t.rim, 0, h + 0.07, 0, w + 0.9, 0.19, w + 0.9);
  m.box(t.roof, 0, h + 0.26, 0, w + 0.9, w * 0.98, w + 0.9, 0.06, 0.06);
  if (t.snow) m.box(snow, 0, h + 0.54, 0, w + 0.86, w * 0.98, w + 0.86, 0.1, 0.1);
  m.lathe('f2af44', 0, h + w * 0.98 + 0.18, 0, 0.16, 0.67, 0.025);
}
function church(m, t) {
  // A nave with side aisles, a rose window and a square campanile.
  gable(m, t, 6.2, 8.12, 5.51, 3.14, stone, t.roof);
  steeple(m.group(-4.4, 0, -1.94), t, 9.2, 3.28);
  for (const s of [-1, 1]) {
    const wing = m.group(s * 3.87, 0, 1.95);
    gable(wing, t, 1.88, 4.17, 3.07, 1.17, stone, t.roof);
    lancet(wing, 0, 0.79, 2.09, 0.62, 1.72);
    for (const x of [-1, 1]) lancet(wing.group(0, 0, 0, s * 90), x, 0.82, 0.94, 0.53, 1.7);
    m.box(chalk, s * 2.93, 0, 4.02, 0.47, 5.37, 0.67, 0.33, 0.53);
    m.box(chalk, s * 1.46, 0, 4.22, 0.5, 3.1, 0.76);
    lancet(m, s * 2.18, 1.28, 4.06, 0.5, 2.36);
  }
  lancet(m, 0, 0.08, 4.07, 1.97, 3.1, oak);
  for (const s of [-1, 1])
    m.section(plinth, 4.33, 0.78, [
      [s * 1.96, 2.85],
      [0, 4.18],
      [0, 4.6],
      [s * 1.96, 3.22],
    ]);
  const centre = [0, 5.77, 4.29];
  m.beam(plinth, [0, 5.77, 4], centre, 1.25, 1.25, 12);
  m.beam(glass, centre, [0, 5.77, 4.33], 1.05, 1.05, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    m.beam(oak, [0, 5.77, 4.36], [1.04 * cos(a), 5.77 + 1.04 * sin(a), 4.36], 0.054);
  }
  m.lathe('ffca73', 0, 8.78, 4.05, 0.085, 1.45);
  m.box('ffca73', 0, 9.72, 4.05, 1.03, 0.16, 0.16);
}

function keep(m, t, w, h, flag = false) {
  m.box(stone, 0, 0, 0, w, h, w);
  m.box(plinth, 0, -0.07, 0, w + 0.3, 0.63, w + 0.3);
  m.box(plinth, 0, h - 0.71, 0, w, 0.41, w, w + 0.5, w + 0.5);
  m.box(chalk, 0, h - 0.3, 0, w + 0.5, 0.4, w + 0.5);
  for (const a of [0, 90, 180, 270]) {
    const side = m.group(0, 0, 0, a);
    const n = Math.round(w / 1.12);
    for (let i = 0; i < n; i++) {
      const x = w * (i / n - 0.5);
      side.box(t.snow ? snow : stone, x, h + 0.09, w / 2, 0.57, 0.69, 0.53);
    }
    for (const x of [-0.22, 0.22]) lancet(side, x * w, h - 3.36, w / 2, 0.51, 1.57);
    side.box(wood, 0, h * 0.4, w / 2, 0.19, 0.92, 0.06);
  }
  if (flag) pennant(m, h + 0.11, t.flag, 2.37);
}
function stronghold(m, t) {
  keep(m.group(-0.4, 0, -1.24), t, 4.66, 10.21, true);
  for (const s of [-1, 1]) {
    const corner = m.group(s * 4.28, 0, 1.92);
    turret(corner, t, s < 0 ? 6.34 : 5.3, 1.54, false, s < 0);
    m.box(stone, s * 2.98, 0, 2.11, 2.1, 3.96, 2);
    m.box(chalk, s * 2.98, 3.89, 2.11, 2.12, 0.26, 2.2);
    for (let j = 0; j < 2; j++) m.box(stone, s * (2.28 + j), 4.13, 2.92, 0.51, 0.51, 0.53);
  }
  vault(m.group(0, 0, 2.02), 4, 4, 2.7, stone, 1.28);
  m.box(wood, 0, 0, 1, 3, 3.89, 0.13);
  m.box(chalk, 0, 4, 2.02, 4.24, 0.25, 2.88);
  m.box(t.snow ? snow : t.roof, 0, 4.25, 2.02, 4.44, 1.52, 3.2, 4.44, 0.21);
}
function market(m, t) {
  const front = m.group(0, 0, 1.1);
  for (let i = -1; i <= 1; i++) vault(front.group(3.12 * i, 0, 1.79), 3.12, 3.21, 1, stone);
  front.box(plinth, 0, 0, -0.92, 9.36, 3.2, 3.2);
  for (let i = -1; i <= 1; i++) lancet(front, i * 3.12, 0.13, 0.7, 1.31, 2.23, oak);
  front.box(chalk, 0, 3.19, 0, 9.62, 0.3, 4.68);
  gable(front.group(0, 3.47, 0, 90), t, 4.59, 9.37, 2.96, 2.24, stone, t.roof);
  for (let i = -2; i <= 2; i++) pane(front, i * 1.77, 4.35, 2.31, 0.86, 1.36, glass);
  steeple(m.group(-2.68, 0, -2.52), t, 8.53, 3.05);
}

export function landmark(m, t, kind) {
  if (kind === 'church') church(m, t);
  else if (kind === 'castle') stronghold(m, t);
  else if (kind === 'market') market(m, t);
  else if (kind === 'watch') {
    keep(m.group(1.85, 0, -0.76), t, 4.11, 9.46, true);
    gable(m.group(-2.16, 0, 0), t, 4, 5.7, 4.08, 2.5, stone, t.roof);
    lancet(m, -2.16, 0.13, 2.86, 1.52, 2.7, oak);
    lancet(m, -2.16, 4.12, 2.86, 0.67, 1.42);
  } else if (kind === 'beacon') beacon(m.group(0, 0, 0, 0, 0.85), t);
  else if (kind === 'mill') windmill(m.group(0, 0, 0, 0, 0.92), t);
  else throw new Error('Unknown landmark ' + kind);
}
