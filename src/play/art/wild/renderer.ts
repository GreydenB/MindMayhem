// One shared WebGL surface for the current viewfinder and animated prints.
// Low-poly shading is baked once. The vertex shader blends two articulated
// poses with breathing motion, so a frame costs a single draw call.
function createStudio() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'low-power' });
  if (!gl) return;
  const program = gl.createProgram()!;
  function shader(type: number, source: string) {
    const sh = gl!.createShader(type)!;
    gl!.shaderSource(sh, source);
    gl!.compileShader(sh);
    gl!.attachShader(program, sh);
    gl!.deleteShader(sh);
  }
  shader(
    gl.VERTEX_SHADER,
    `
   attribute vec3 point,delta,pigment;
   uniform float pose;
   varying vec3 color;
   void main(){
     color=pigment;
     gl_Position=vec4(point+delta*pose,1.);
   }
 `,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `
   precision mediump float;
   varying vec3 color;
   void main(){gl_FragColor=vec4(color,1.);}
 `,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const locations = ['point', 'delta', 'pigment'].map((key) => gl.getAttribLocation(program, key));
  for (const loc of locations) gl.enableVertexAttribArray(loc);
  const u = gl.getUniformLocation(program, 'pose');
  // Keep a buffer per visible shot. Switching between album prints should
  // never upload their geometry again.
  return (ctx: CanvasRenderingContext2D, data: Float32Array) => {
    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return {
      draw(t: number) {
        if (gl.isContextLost()) return false;
        const { width, height } = ctx.canvas;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        for (const [i, loc] of locations.entries())
          gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 36, i * 12);
        gl.uniform1f(u, t);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, data.length / 9);
        ctx.drawImage(canvas, 0, 0);
        return true;
      },
      dispose: () => gl.deleteBuffer(buffer),
    };
  };
}
let studio: ReturnType<typeof createStudio> | null;
export function prepare(ctx: CanvasRenderingContext2D, data: Float32Array) {
  if (studio === undefined) studio = createStudio() ?? null;
  const scene = studio?.(ctx, data);
  let fallback: ReturnType<typeof softwareFrame> | undefined;
  return {
    accelerated: !!scene,
    draw(t: number) {
      if (scene?.draw(t)) return;
      fallback ??= softwareFrame(ctx, data);
      fallback(t);
    },
    dispose: () => scene?.dispose(),
  };
}

// Keep both the colour and depth of the scenery so grass can still
// overlap a moving animal even on devices without WebGL.
export function softwareFrame(ctx: CanvasRenderingContext2D, data: Float32Array) {
  const { width, height } = ctx.canvas;
  const still: number[] = [],
    moving: number[] = [];
  for (let i = 0; i < data.length; i += 27) {
    const moves = (k: number) => data[i + k + 3] || data[i + k + 4] || data[i + k + 5];
    (moves(0) || moves(9) || moves(18) ? moving : still).push(i);
  }
  const background = ctx.createImageData(width, height);
  const groundDepth = new Float32Array(width * height).fill(2);
  rasterize(data, still, 0, background, groundDepth);
  const image = ctx.createImageData(width, height);
  const depth = new Float32Array(width * height);
  return (t: number) => {
    image.data.set(background.data);
    depth.set(groundDepth);
    rasterize(data, moving, t, image, depth);
    ctx.putImageData(image, 0, 0);
  };
}

function rasterize(
  data: Float32Array,
  triangles: number[],
  t: number,
  image: ImageData,
  depth: Float32Array,
) {
  const { width: w, height: h, data: pixels } = image;
  for (const i of triangles) {
    const x = (k: number) => (1 + data[i + k] + t * data[i + k + 3]) * w * 0.5;
    const y = (k: number) => (1 - data[i + k + 1] - t * data[i + k + 4]) * h * 0.5;
    const ax = x(0),
      bx = x(9),
      cx = x(18),
      ay = y(0),
      by = y(9),
      cy = y(18);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 0.0001) continue;
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      right = Math.min(w - 1, Math.max(ax, bx, cx));
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      bottom = Math.min(h - 1, Math.max(ay, by, cy));
    for (let v = top; v <= bottom; v++)
      for (let u = left; u <= right; u++) {
        const alpha = ((u - ax) * (cy - ay) - (v - ay) * (cx - ax)) / area;
        const beta = ((v - ay) * (bx - ax) - (u - ax) * (by - ay)) / area;
        if (alpha < 0 || beta < 0 || alpha + beta > 1) continue;
        const z = (1 - alpha - beta) * data[i + 2] + alpha * data[i + 11] + beta * data[i + 20],
          j = v * w + u;
        if (z >= depth[j]) continue;
        depth[j] = z;
        for (let k = 0; k < 3; k++) {
          pixels[4 * j + k] =
            ((1 - alpha - beta) * data[i + 6 + k] + alpha * data[i + 15 + k] + beta * data[i + 24 + k]) * 255;
        }
        pixels[4 * j + 3] = 255;
      }
  }
}
