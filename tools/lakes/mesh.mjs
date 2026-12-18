// Metres, Y up. A child frame inherits its parent's origin, yaw and scale.
export const { sin, cos, PI, hypot } = Math;
export const rad = (deg) => (deg * PI) / 180;
export const unit = (v) => {
  const length = hypot(...v) || 1;
  return v.map((c) => c / length);
};
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const minus = (a, b) => a.map((v, i) => v - b[i]);
export const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
export const color = (str) => (Array.isArray(str) ? str : str.match(/../g).map((c) => parseInt(c, 16)));
export const tint = (a, f) => color(a).map((c) => c * f);
export const mix = (a, b, f) => color(a).map((v, i) => v + (color(b)[i] - v) * f);
export const clamp = (n) => Math.max(0, Math.min(1, n));
export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export function rng(seed) {
  let n = seed;
  return (lo = 0, hi = 1) => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return lo + ((hi - lo) * n) / 4294967296;
  };
}

export class Mesh {
  constructor(faces = [], origin = [0, 0, 0], yaw = 0, scale = 1) {
    this.faces = faces;
    this.origin = origin;
    this.yaw = yaw;
    this.c = cos(rad(yaw)) * scale;
    this.s = sin(rad(yaw)) * scale;
    this.scale = scale;
  }
  at(x, y, z) {
    return [
      this.origin[0] + x * this.c + z * this.s,
      this.origin[1] + y * this.scale,
      this.origin[2] + z * this.c - x * this.s,
    ];
  }
  group(x, y, z, yaw = 0, scale = 1) {
    return new Mesh(this.faces, this.at(x, y, z), this.yaw + yaw, this.scale * scale);
  }
  // Convex faces are tessellated here, before the camera or lighting is chosen.
  face(material, ...points) {
    const rgb = color(material.rgb ?? material);
    const verts = points.map((p) => this.at(...p));
    const a = verts[0];
    for (let i = 2; i < verts.length; i++) {
      const b = verts[i - 1],
        c = verts[i];
      const normal = cross(minus(b, a), minus(c, a));
      if (hypot(...normal) > 1e-7)
        this.faces.push({
          a,
          b,
          c,
          normal: unit(normal),
          rgb,
          emission: material.emission ?? 0,
          haze: material.haze ?? 0,
        });
    }
  }
  loft(mat, lower, upper, cap = true) {
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      this.face(mat, lower[i], lower[j], upper[j], upper[i]);
    }
    if (cap) {
      this.face(mat, ...lower.slice().reverse());
      this.face(mat, ...upper);
    }
  }
  // The vertical coordinate always denotes the bottom of a solid.
  box(mat, x, y, z, w, h, d, w2 = w, d2 = d) {
    const corners = (width, height, depth) => [
      [x - width / 2, height, z - depth / 2],
      [x - width / 2, height, z + depth / 2],
      [x + width / 2, height, z + depth / 2],
      [x + width / 2, height, z - depth / 2],
    ];
    this.loft(mat, corners(w, y, d), corners(w2, y + h, d2));
  }
  lathe(mat, x, y, z, r, h, r2 = r, n = 8, phase = PI / n) {
    const ring = (radius, height) =>
      range(n, (i) => {
        const a = phase - (i * 2 * PI) / n;
        return [x + radius * cos(a), height, z + radius * sin(a)];
      });
    this.loft(mat, ring(r, y), ring(r2, y + h));
  }
  beam(mat, a, b, r, r2 = r, n = 5) {
    const axis = unit(minus(b, a));
    const u = unit(cross(axis, Math.abs(axis[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(axis, u);
    const ring = (p, radius) =>
      range(n, (i) =>
        p.map((x, j) => x + radius * (u[j] * cos((2 * PI * i) / n) + v[j] * sin((2 * PI * i) / n))),
      );
    this.loft(mat, ring(a, r), ring(b, r2));
  }
  // Extrude a convex section in the XY plane along the local Z axis.
  section(mat, z, d, points) {
    const outline = (at) => points.map(([x, y]) => [x, y, at]);
    this.loft(mat, outline(z - d / 2), outline(z + d / 2));
  }
}
