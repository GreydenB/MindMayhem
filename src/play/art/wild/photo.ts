import { random } from '../../engine';
import { Mesh, sub, cross, unit, type Point, mix } from './mesh';
import { animal } from './wildlife';
import { biomes, environment } from './habitat';

export type Shot = { seed: string; place: number; index: number; quality: number };
export function subject({ seed, index, place }: Shot) {
  // Visit all three species before repeating. Art draws never consume the
  // opportunity stream. The same saved shot can be developed again on resume.
  const rng = random(seed + '|species|' + place);
  let order = rng.shuffle([0, 1, 2]);
  for (let i = 3; i <= index; i += 3) {
    const previous = order[2];
    order = rng.shuffle(order);
    if (order[0] === previous) [order[0], order[1]] = [order[1], order[0]];
  }
  return place * 3 + order[index % 3];
}
type Projection = { cp: number; sp: number; ground: number };
function project(m: Mesh, camera: Projection) {
  const { cp, sp, ground } = camera;
  for (const point of new Set(m.points)) {
    const [, y, z] = point;
    point[1] = cp * y - sp * z + ground;
    point[2] = cp * z + sp * y;
  }
}

export function lens(shot: Shot) {
  const rng = random([shot.seed, shot.place, shot.index, 'lens'].join('|'));
  return { flip: rng.chance(0.5) ? 1 : -1, rng };
}
export function compose(shot: Shot) {
  const id = subject(shot),
    { rng, flip } = lens(shot);
  const sample = (a: number, b: number) => a + ((b - a) * rng.int(1000)) / 1000;
  const place = shot.place,
    b = biomes[place],
    branch = id === 0 || id === 2;
  const yaw = sample(0.15, id === 2 ? 0.57 : id === 0 ? 0.61 : id === 11 ? 1.02 : 0.89);
  const pitch = sample(0.14, 0.29) + (id === 11 ? 0.24 : 0);
  const cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const pose = {
    turn: sample(-0.18, 0.75),
    nod: sample(-0.3, 0.16),
    step: sample(-11, 11),
    lift: sample(0.05, 1),
  };
  const poses = [-1, 1].map((sway) => {
    const m = animal(id, { ...pose, sway, turn: pose.turn + 0.058 * sway, nod: pose.nod + 0.045 * sway });
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw);
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    const points = new Set(m.points);
    for (const v of points) {
      const [x, y, z] = v;
      v[0] = flip * (cy * x - sy * z);
      v[2] = sy * x + cy * z;
      if (branch && (x < -78 || x > 94)) continue;
      minX = Math.min(minX, v[0]);
      maxX = Math.max(maxX, v[0]);
      const height = cp * y - sp * v[2];
      minY = Math.min(minY, height);
      maxY = Math.max(maxY, height);
    }
    return { m, points, minX, maxX, minY, maxY };
  });
  const minX = Math.min(...poses.map((p) => p.minX)),
    maxX = Math.max(...poses.map((p) => p.maxX));
  const minY = Math.min(...poses.map((p) => p.minY)),
    maxY = Math.max(...poses.map((p) => p.maxY));
  const zoom = sample(0.86, 1.035) * (0.86 + shot.quality * 0.0015);
  const scale = zoom * Math.min(135 / (maxX - minX), 86 / (maxY - minY));
  const margin = Math.min(23, 84 - (maxX - minX) * scale * 0.5);
  const origin = -(minX + maxX) * scale * 0.5 + sample(-margin, margin * 0.45) * flip;
  const ground = -(maxY + minY) * scale * 0.5 + sample(-4, 3);
  const camera = { cp, sp, ground };
  const { mesh: land, sunX, sunY, dawn } = environment(place, rng, pitch, ground, flip);
  for (const { points } of poses)
    for (const v of points) {
      v[0] = v[0] * scale + origin;
      v[1] *= scale;
      v[2] *= scale;
    }
  if (!branch) {
    land.blob(
      [origin, 0.22, 0],
      [(maxX - minX) * scale * 0.39, 0.2, 13],
      mix(b.floor, b.shade, 0.68),
      0,
      18,
      3,
    );
    if (place === 3)
      for (let i = 0; i < 3; i++) {
        const x = origin + (i - 1) * 22;
        land.blob([x, 0.52, 0], [11, 0.12, 4], 0x9cd6cb, 0, 16, 2);
        land.blob([x, 0.7, 0], [10, 0.1, 3], b.shade, 0, 16, 2);
      }
  }
  const [first, last] = poses;
  const shadowFaces = branch ? [] : first.m.faces;
  const count = (land.faces.length + first.m.faces.length + shadowFaces.length) * 3;
  const data = new Float32Array(count * 9);
  let cursor = 0;
  // Roll off highlights so ivory fur keeps its facets against the snow.
  function highlight(channel: number) {
    return (channel <= 215 ? channel : 215 + (40 * (channel - 215)) / (channel - 175)) / 255;
  }
  function vertex(p: Point, to: Point, r: number, g: number, b: number) {
    data[cursor++] = p[0] / 90;
    data[cursor++] = p[1] / 54;
    data[cursor++] = -p[2] / 400;
    data[cursor++] = (to[0] - p[0]) / 90;
    data[cursor++] = (to[1] - p[1]) / 54;
    data[cursor++] = -(to[2] - p[2]) / 400;
    data[cursor++] = r;
    data[cursor++] = g;
    data[cursor++] = b;
  }
  // Project both articulated poses onto the clearing. In the wetlands
  // the surface mirrors a foreshortened silhouette broken by ripples.
  const wet = place === 3;
  const shade = mix(b.floor, b.shade, 0.55);
  function cast([x, y, z]: Point): Point {
    const dz = wet ? z + (y * 0.58 * cp) / sp : z - y * 0.24;
    const drift = wet ? Math.sin(dz * 0.58) * 1.2 : -y * 0.47 * flip;
    return [x + drift, ground + 0.12 - dz * sp, cp * dz];
  }
  for (let i = 0; i < shadowFaces.length; i++) {
    const face = shadowFaces[i];
    const color = wet ? mix(0x367e89, face[3], 0.22) : shade;
    for (let j = 0; j < 3; j++) {
      const a = cast(face[j] as Point),
        d = cast(last.m.faces[i][j] as Point);
      vertex(a, d, (color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255);
    }
  }
  function emit(m: Mesh, final?: Mesh) {
    project(m, camera);
    if (final) project(final, camera);
    for (let i = 0; i < m.faces.length; i++) {
      const f = m.faces[i],
        to = final?.faces[i] ?? f;
      const [a, d, e, ink] = f;
      const normal = unit(cross(sub(d, a), sub(e, a)));
      const [nx, ny, nz] = normal;
      const sign = nz < 0 ? -1 : 1;
      const light = Math.max(-0.9, sign * (nx * flip * 0.52 + ny * 0.8 + nz * 0.29));
      const back = 1 - Math.abs(nz);
      const glow = ink < 0 ? 0 : Math.max(0, light) * back * back;
      const fog = final || ink < 0 ? 0 : Math.min(0.82, Math.max(0, (-a[2] - 12) / 244));
      const color = ink < 0 ? -ink : mix(ink, b.haze, fog);
      const intensity = ink < 0 ? 1 : 1 + (0.39 * light - 0.106) * (1 - fog);
      const r = (color >> 16) * intensity + glow * 38;
      const g = ((color >> 8) & 255) * intensity + glow * 29;
      const blue = (color & 255) * intensity + glow * 13 + (ink < 0 ? 0 : Math.max(0, -light) * 23);
      for (let j = 0; j < 3; j++) {
        const p = f[j] as Point;
        const x = p[0],
          y = p[1];
        // Atmospheric scatter and falloff are evaluated once per vertex,
        // with the same colours in WebGL and the software rasterizer.
        const lamp = 1 / (1 + ((x - sunX) ** 2 + (y - sunY) ** 2) / 820);
        const scatter = lamp * (final ? 0.08 : ink < 0 ? 0.29 : 0.37);
        const edge = Math.min(1, (x / 98) ** 2 + (y / 62) ** 2);
        const exposure = 1 - (ink < 0 ? 0 : edge * edge * 0.16);
        const warm = dawn ? 1.045 : 1;
        const grade = (c: number, light: number) => highlight(c * exposure * (1 - scatter) + light * scatter);
        vertex(p, to[j] as Point, grade(r * warm, 255), grade(g, 224), grade(blue / warm, 152));
      }
    }
  }
  emit(land);
  emit(first.m, last.m);
  return data;
}
