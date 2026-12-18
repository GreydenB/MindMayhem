import { Mesh, type Point, pi, add, mul, sub, unit, cross } from '../wild/mesh';

export const pine = 0x226b68,
  timber = 0x733f37,
  dark = 0x332b48,
  gold = 0xffb744,
  ivory = 0xfff1ca;
export const roofs = [0xe05146, 0x1d9aa3, 0x4b5898, 0xff9f32, 0xb54d86, 0x3f9261];
export const snow = 0xf0faff;

// Local models face +Z. Rotate their vertices into the village before baking
// the lighting, so the same side stays in sun in every view.
export class Model extends Mesh {
  at(x: number, y: number, z: number, yaw: number, scale: number, build: () => void) {
    const start = this.points.length;
    build();
    const c = Math.cos(yaw) * scale,
      s = Math.sin(yaw) * scale;
    for (const p of new Set(this.points.slice(start))) {
      const [a, b, d] = p;
      p[0] = x + a * c + d * s;
      p[1] = y + b * scale;
      p[2] = z + d * c - a * s;
    }
  }
  // Horizontal faces are wound upward. The height is measured from the base.
  slab(x: number, y: number, z: number, w: number, d: number, color: number) {
    const a = w / 2,
      b = d / 2;
    this.quad([x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], color);
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    const a = w / 2,
      b = d / 2;
    const top: Point[] = [
      [x - a, y + h, z + b],
      [x + a, y + h, z + b],
      [x + a, y + h, z - b],
      [x - a, y + h, z - b],
    ];
    this.quad(top[0], top[1], top[2], top[3], color);
    for (let i = 0; i < 4; i++) {
      const p = top[i],
        q = top[(i + 1) % 4];
      this.quad([p[0], y, p[2]], [q[0], y, q[2]], q, p, color);
    }
  }
  round(x: number, y: number, z: number, r: number, top: number, h: number, color: number, n = 9) {
    const ring = (height: number, radius: number) =>
      Array.from({ length: n }, (_, i): Point => {
        const a = ((i + 0.5) * pi * 2) / n;
        return [x + radius * Math.sin(a), height, z + radius * Math.cos(a)];
      });
    const lo = ring(y, r),
      hi = ring(y + h, top);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (top) this.quad(lo[i], lo[j], hi[j], hi[i], color);
      else this.tri(lo[i], lo[j], hi[i], color);
    }
    if (top) this.fan(hi, [x, y + h, z], color);
  }
  // Cast the convex silhouette onto the paving and lawn.
  shadow(color: number, build: () => void) {
    const start = this.points.length;
    build();
    const points = this.points
      .slice(start)
      .map(([x, y, z]): Point => [x + y * 0.46, 0.065, z - y * 0.29])
      .sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    function chain(list: Point[]) {
      const hull: Point[] = [];
      for (const p of list) {
        while (hull.length >= 2) {
          const a = hull[hull.length - 2],
            b = hull[hull.length - 1];
          if ((b[0] - a[0]) * (p[2] - a[2]) > (p[0] - a[0]) * (b[2] - a[2])) break;
          hull.pop();
        }
        hull.push(p);
      }
      hull.pop();
      return hull;
    }
    const rim = [...chain(points), ...chain(points.reverse())];
    this.fan(rim, mul(rim.reduce(add), 1 / rim.length), -color);
  }
  // Vertices are interleaved as position and RGB. Negative paint is self-lit.
  bake() {
    const data = new Float32Array(this.faces.length * 18);
    let i = 0;
    for (const [a, b, c, paint] of this.faces) {
      const [nx, ny, nz] = unit(cross(sub(b, a), sub(c, a)));
      const light = Math.max(-0.75, Math.min(1, -0.55 * nx + 0.81 * ny + 0.4 * nz));
      const intensity = paint < 0 ? 1 : 0.85 + 0.26 * light;
      const cool = paint < 0 ? 0 : Math.max(0, 0.25 - light) * 0.085;
      const rgb = Math.abs(paint);
      for (const v of [a, b, c]) {
        data[i++] = v[0];
        data[i++] = v[1];
        data[i++] = v[2];
        data[i++] = ((rgb >> 16) * intensity) / 255;
        data[i++] = (((rgb >> 8) & 255) * intensity) / 255 + cool * 0.28;
        data[i++] = ((rgb & 255) * intensity) / 255 + cool;
      }
    }
    return data;
  }
}
