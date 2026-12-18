import type { ReactNode } from 'react';

type Vertex = [x: number, y: number, z: number];
type Ring = [height: number, radius: number, depth: number, x?: number, z?: number];
type Paint = readonly [highlight: string, light: string, middle: string, dark: string, shade: string];

export const porcelain: Paint = ['#fffef4', '#f7f4ff', '#dfdbfc', '#aca9df', '#7876b2'];
export const midnight: Paint = ['#494778', '#2c2b55', '#1a1b3a', '#10112a', '#090a20'];
export const lilac: Paint = ['#e6d9ff', '#b4a4f6', '#887cda', '#5952aa', '#3a3477'];
export const brass: Paint = ['#fff5bd', '#ffda82', '#eea352', '#be6a46', '#844066'];

// Small orthographic mesh renderer. Parts follow the model's assembly order.
// Back faces are culled after projection; the light stays fixed as a part turns.
export function carve(yaw = 0, pitch = 0.12, pivot = 0) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    u = Math.sin(pitch),
    v = Math.cos(pitch);
  const project = ([x, y, z]: Vertex): Vertex => [
    x * c + z * s,
    pivot + (y - pivot) * v + u * (z * c - x * s),
    (z * c - x * s) * v - (y - pivot) * u,
  ];
  const xy = ([x, y]: Vertex) => Number(x.toFixed(2)) + ',' + Number(y.toFixed(2));
  function polygon(vertices: Vertex[], color: string, key?: number) {
    return (
      <polygon
        key={key}
        fill={color}
        stroke={color}
        strokeWidth=".32"
        strokeLinejoin="round"
        points={vertices.map(xy).join(' ')}
      />
    );
  }
  function face(color: string, ...vertices: Vertex[]) {
    return polygon(vertices.map(project), color);
  }
  function sweep(rings: Ring[], paint: Paint, steps = 10, axis: 'y' | 'z' = 'y') {
    const layers = rings.map(([y, w, d, x = 0, z = 0]) =>
      Array.from({ length: steps }, (_, i) => {
        const theta = ((i + 0.5) * Math.PI * 2) / steps;
        const a = x + w * Math.sin(theta),
          b = z + d * Math.cos(theta);
        return project(axis === 'y' ? [a, y, b] : [a, -b, y]);
      }),
    );
    const mesh: ReactNode[] = [];
    function plane(points: Vertex[]) {
      const [a, b, k] = points;
      const ab = b.map((x, i) => x - a[i]),
        ac = k.map((x, i) => x - a[i]);
      const nx = ab[1] * ac[2] - ab[2] * ac[1],
        ny = ab[2] * ac[0] - ab[0] * ac[2],
        nz = ab[0] * ac[1] - ab[1] * ac[0];
      if (nz <= 0.001) return;
      const light = (-0.63 * nx - 0.59 * ny + 0.45 * nz) / Math.hypot(nx, ny, nz);
      mesh.push(
        polygon(
          points,
          paint[light > 0.84 ? 0 : light > 0.5 ? 1 : light > 0.06 ? 2 : light > -0.42 ? 3 : 4],
          mesh.length,
        ),
      );
    }
    plane([...layers[0]].reverse());
    for (let j = 1; j < layers.length; j++) {
      const top = layers[j - 1],
        bottom = layers[j];
      for (let i = 0; i < steps; i++) {
        const next = (i + 1) % steps;
        plane([top[i], top[next], bottom[next], bottom[i]]);
      }
    }
    plane(layers[layers.length - 1]);
    return <g>{mesh}</g>;
  }
  function gem([x, y, z]: Vertex, w: number, h: number, paint: Paint, steps = 8) {
    return sweep(
      [
        [y - h, w * 0.38, w * 0.38, x, z],
        [y - h * 0.5, w * 0.86, w * 0.86, x, z],
        [y, w, w, x, z],
        [y + h * 0.68, w * 0.77, w * 0.77, x, z],
        [y + h, w * 0.33, w * 0.33, x, z],
      ],
      paint,
      steps,
    );
  }
  function line(color: string, width: number, ...points: Vertex[]) {
    return (
      <polyline
        points={points.map((p) => xy(project(p))).join(' ')}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    );
  }
  return { face, sweep, gem, line };
}
