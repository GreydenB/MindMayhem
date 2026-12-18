import type { Village } from '../../rules/Parallax.js';
import type { Geometry } from './town';
import { softwareFrame } from '../wild/renderer';
import { type Point } from '../wild/mesh';

const aspect = 1.6;
export function camera(town: Village, index: number, travel: number) {
  const p = town.people[index];
  const t = travel * travel * (3 - 2 * travel);
  // At later tiers enter the square from different sides. Take the
  // shorter arc to reach the traveler's bearing, even across north.
  const delta = p.yaw - town.bearing;
  const yaw = town.bearing + t * Math.atan2(Math.sin(delta), Math.cos(delta));
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const scale = [1.025, 1.06, 1.11, 1.2][town.stage] + 0.17 * Math.abs(Math.sin(town.bearing));
  const height = (1 - t) * 33 * scale;
  const back = 22 * scale * Math.pow(1 - t, 1.55);
  const lot = town.plots[p.plot];
  const near = Math.max(0, 8 - Math.hypot(lot.x - p.x, lot.z - p.z));
  const pitch = Math.atan2(
    -height - 1.45 + (2.26 + near * 0.22 + (lot.kind === 'clock' ? 0.29 : 0)) * t,
    back + 6 * t,
  );
  const u = Math.cos(pitch),
    v = Math.sin(pitch);
  const eye: Point = [p.x * t - s * back, 1.54 + height, p.z * t + c * back];
  const right: Point = [c, 0, s],
    up: Point = [-s * v, u, c * v],
    forward: Point = [s * u, v, -c * u];
  const lens = 1 / (0.46 + (0.685 + 0.064 * near) * t);
  return { eye, right, up, forward, lens, travel, index };
}
type Camera = ReturnType<typeof camera>;
export function project(cam: Camera, x: number, y: number, z: number) {
  const dot = ([a, b, c]: Point) => (x - cam.eye[0]) * a + (y - cam.eye[1]) * b + (z - cam.eye[2]) * c;
  return [dot(cam.right) * cam.lens, dot(cam.up) * cam.lens * aspect, dot(cam.forward)];
}

function studio() {
  const buffer = document.createElement('canvas');
  const gl = buffer.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!gl) return;
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  shader(
    gl.VERTEX_SHADER,
    `
    attribute vec3 position, pigment;
    uniform vec3 eye, right, up, forward, mist;
    uniform float lens, fog;
    varying vec3 shade;
    void main(){
      vec3 p=position-eye;
      float d=dot(p,forward);
      gl_Position=vec4(dot(p,right)*lens,dot(p,up)*lens*1.6,d-.2,d);
      shade=mix(pigment,mist,fog*smoothstep(10.,49.,d));
    }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    varying vec3 shade;
    void main(){gl_FragColor=vec4(shade,1.);}
  `,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [i, key] of ['position', 'pigment'].entries()) {
    const loc = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, i * 12);
  }
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const eye = uniform('eye'),
    right = uniform('right'),
    up = uniform('up'),
    forward = uniform('forward'),
    lens = uniform('lens'),
    fog = uniform('fog'),
    mist = uniform('mist');
  let previous: Float32Array | undefined;
  return (ctx: CanvasRenderingContext2D, scene: Geometry, cam: Camera, first: number, last: number) => {
    if (gl.isContextLost()) return false;
    const { data } = scene,
      { width, height } = ctx.canvas;
    if (buffer.width !== width || buffer.height !== height) {
      buffer.width = width;
      buffer.height = height;
      gl.viewport(0, 0, width, height);
    }
    if (data !== previous) {
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      previous = data;
    }
    gl.uniform3fv(eye, cam.eye);
    gl.uniform3fv(right, cam.right);
    gl.uniform3fv(up, cam.up);
    gl.uniform3fv(forward, cam.forward);
    gl.uniform1f(lens, cam.lens);
    gl.uniform1f(fog, 0.72 * cam.travel);
    gl.uniform3f(mist, (scene.mist >> 16) / 255, ((scene.mist >> 8) & 255) / 255, (scene.mist & 255) / 255);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, first);
    if (last < scene.offsets.at(-1)!) gl.drawArrays(gl.TRIANGLES, last, scene.offsets.at(-1)! - last);
    ctx.drawImage(buffer, 0, 0);
    return true;
  };
}
let gpu: ReturnType<typeof studio> | null;
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
export function render(canvas: HTMLCanvasElement, scene: Geometry, cam: Camera) {
  const ctx = canvas.getContext('2d')!;
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.69);
  bg.addColorStop(0, hex(scene.sky));
  bg.addColorStop(1, hex(scene.mist));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const { data, offsets } = scene;
  // Only the overhead view includes the gold direction marker. Hide the
  // camera's own body when it reaches eye height.
  const first = cam.travel === 0 ? data.length / 6 : cam.travel < 0.76 ? offsets.at(-1)! : offsets[cam.index];
  const last = cam.travel < 0.76 ? data.length / 6 : offsets[cam.index + 1];
  if (gpu === undefined) gpu = studio() ?? null;
  if (gpu?.(ctx, scene, cam, first, last)) return true;

  // Clip triangles at the near plane before perspective division. Reuse
  // the depth-tested CPU rasterizer on browsers without WebGL.
  const tris: number[] = [];
  function vertex(p: number[]) {
    const [x, y, z, r, g, b] = p;
    const k = Math.min(1, Math.max(0, (z - 10) / 39));
    const haze = k * k * (3 - 2 * k) * cam.travel * 0.72;
    tris.push(
      x / z,
      y / z,
      1 - 0.2 / z,
      0,
      0,
      0,
      r * (1 - haze) + ((scene.mist >> 16) / 255) * haze,
      g * (1 - haze) + (((scene.mist >> 8) & 255) / 255) * haze,
      b * (1 - haze) + ((scene.mist & 255) / 255) * haze,
    );
  }
  for (let i = 0; i < data.length; i += 18) {
    if (i >= first * 6 && (i < last * 6 || i >= offsets.at(-1)! * 6)) continue;
    const points = [i, i + 6, i + 12].map((k) => [
      ...project(cam, data[k], data[k + 1], data[k + 2]),
      data[k + 3],
      data[k + 4],
      data[k + 5],
    ]);
    const poly: number[][] = [];
    for (let j = 0; j < 3; j++) {
      const a = points[j],
        b = points[(j + 1) % 3];
      if (a[2] >= 0.1) poly.push(a);
      if (a[2] >= 0.1 !== b[2] >= 0.1) {
        const t = (0.1 - a[2]) / (b[2] - a[2]);
        poly.push(a.map((v, k) => v + t * (b[k] - v)));
      }
    }
    for (let j = 2; j < poly.length; j++) {
      vertex(poly[0]);
      vertex(poly[j - 1]);
      vertex(poly[j]);
    }
  }
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  softwareFrame(layer.getContext('2d')!, new Float32Array(tris))(0);
  ctx.drawImage(layer, 0, 0);
  return false;
}
