// Right-handed, Y up. Animals face +X before posing.
export type Point = [number, number, number];
export type Face = [Point, Point, Point, number];
export type Paint = number | ((x: number, y: number, z: number) => number);
export const pi = Math.PI;
export const sides = [-1, 1];
export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Point, k: number): Point => [a[0] * k, a[1] * k, a[2] * k];
export const cross = ([x, y, z]: Point, [a, b, c]: Point): Point => [
  y * c - z * b,
  z * a - x * c,
  x * b - y * a,
];
export function unit(p: Point) {
  return mul(p, 1 / (Math.hypot(...p) || 1));
}
export function mix(a: number, b: number, t: number) {
  const lerp = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (lerp(16) << 16) | (lerp(8) << 8) | lerp(0);
}
export class Mesh {
  faces: Face[] = [];
  points: Point[] = [];
  vertex(p: Point) {
    this.points.push(p);
    return p;
  }
  tri(a: Point, b: Point, c: Point, ink: number) {
    this.faces.push([this.vertex(a), this.vertex(b), this.vertex(c), ink]);
  }
  quad(a: Point, b: Point, c: Point, d: Point, ink: number) {
    this.tri(a, b, c, ink);
    this.tri(c, d, a, ink);
  }
  joint(center: Point, yaw: number, tilt: number, build: () => void) {
    const start = this.points.length;
    build();
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    for (const p of new Set(this.points.slice(start))) {
      const [x, y, z] = sub(p, center),
        u = x * ct - y * st;
      p[0] = center[0] + u * cy - z * sy;
      p[1] = center[1] + x * st + y * ct;
      p[2] = center[2] + u * sy + z * cy;
    }
  }
  blob(p: Point, r: Point, ink: Paint, tilt = 0, n = 10, bands = 6) {
    let prev: Point[] = [];
    const ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const face = (a: Point, b: Point, c: Point) => {
      const color = typeof ink === 'number' ? ink : ink(...sub(mul(add(a, add(b, c)), 1 / 3), p));
      this.faces.push([a, b, c, color]);
    };
    for (let j = 0; j <= bands; j++) {
      const t = pi * (j / bands - 0.5);
      const row: Point[] = [];
      for (let i = 0; i < n; i++) {
        const angle = ((i + (j % 2) * 0.35) * 2 * pi) / n;
        const x = r[0] * Math.cos(t) * Math.cos(angle),
          y = r[1] * Math.sin(t);
        row.push(
          this.vertex([
            p[0] + x * ct - y * st,
            p[1] + x * st + y * ct,
            p[2] + r[2] * Math.cos(t) * Math.sin(angle),
          ]),
        );
      }
      if (j)
        for (let i = 0; i < n; i++) {
          const k = (i + 1) % n;
          if (j > 1) face(prev[i], prev[k], row[i]);
          if (j < bands) face(row[i], row[k], prev[k]);
        }
      prev = row;
    }
  }
  tube(path: Point[], radii: number[], ink: number, n = 7) {
    let prev: Point[] = [],
      axis: Point | undefined;
    for (let j = 0; j < path.length; j++) {
      const p = path[j],
        d = unit(sub(path[Math.min(path.length - 1, j + 1)], path[Math.max(0, j - 1)]));
      if (!axis) axis = Math.abs(d[2]) < 0.93 ? [0, 0, 1] : [1, 0, 0];
      const right = unit(cross(d, axis));
      axis = cross(right, d);
      const row: Point[] = [];
      for (let i = 0; i < n; i++) {
        const t = (i * 2 * pi) / n;
        row.push(this.vertex(add(p, mul(add(mul(right, Math.sin(t)), mul(axis, Math.cos(t))), radii[j]))));
      }
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        if (j === 0 || j === path.length - 1) this.faces.push([row[i], row[k], this.vertex(p), ink]);
        if (j) this.faces.push([prev[i], prev[k], row[i], ink], [row[i], prev[k], row[k], ink]);
      }
      prev = row;
    }
  }
  fan(rim: Point[], peak: Point, color: number) {
    for (let i = 0; i < rim.length; i++) this.tri(rim[i], rim[(i + 1) % rim.length], peak, color);
  }
}
