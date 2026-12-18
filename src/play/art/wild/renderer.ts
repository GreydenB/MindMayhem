// One shared WebGL surface for the current viewfinder and the still prints.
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
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [i, key] of ['point', 'delta', 'pigment'].entries()) {
    const loc = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 36, i * 12);
  }
  const u = gl.getUniformLocation(program, 'pose');
  let previous: Float32Array | undefined;
  return (ctx: CanvasRenderingContext2D, data: Float32Array, t: number) => {
    if (gl.isContextLost()) return false;
    const { width, height } = ctx.canvas;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    if (data !== previous) {
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      previous = data;
    }
    gl.uniform1f(u, t);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 9);
    ctx.drawImage(canvas, 0, 0);
    return true;
  };
}
let studio: ReturnType<typeof createStudio> | null;
export function render(ctx: CanvasRenderingContext2D, data: Float32Array, t: number) {
  if (studio === undefined) studio = createStudio() ?? null;
  if (studio && studio(ctx, data, t)) return true;
  // Same 3D triangles and z test for browsers without hardware WebGL.
  const { width: w, height: h } = ctx.canvas;
  const image = ctx.createImageData(w, h);
  const depth = new Float32Array(w * h).fill(2);
  const pixels = image.data;
  for (let i = 0; i < data.length; i += 27) {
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
  ctx.putImageData(image, 0, 0);
  return false;
}
