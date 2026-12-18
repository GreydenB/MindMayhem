// Offline orthographic renderer. Triangle IDs and camera depths are kept separate
// so the same mesh can be lit, reflected and photographed from different angles.
import { color, unit, dot, cross, rad, sin, cos, clamp, mix, rng, range } from './mesh.mjs';

function view(width, height, span, center, eye) {
  const right = unit(cross([0, 1, 0], eye)),
    up = cross(eye, right);
  const scale = width / span,
    ox = width / 2 - dot(center, right) * scale,
    oy = height / 2 + dot(center, up) * scale;
  const project = (p) => [ox + dot(p, right) * scale, oy - dot(p, up) * scale, dot(p, eye)];
  const depth = new Float32Array(width * height).fill(-1e4);
  const ids = new Int32Array(width * height).fill(-1);
  function render(faces, shadow = false) {
    for (let i = 0; i < faces.length; i++) {
      const face = faces[i];
      if (shadow && face.haze) continue;
      const [ax, ay, az] = project(face.a),
        [bx, by, bz] = project(face.b),
        [cx, cy, cz] = project(face.c);
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
        x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
        y1 = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
      if (x0 > x1 || y0 > y1) continue;
      const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(det) < 1e-7) continue;
      const ux = (cy - ay) / det,
        uy = (ax - cx) / det,
        vx = (ay - by) / det,
        vy = (bx - ax) / det;
      for (let y = y0; y <= y1; y++) {
        let u = (x0 - ax) * ux + (y - ay) * uy,
          v = (x0 - ax) * vx + (y - ay) * vy;
        for (let x = x0, k = y * width + x; x <= x1; x++, k++, u += ux, v += vx) {
          if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
          const z = az + (bz - az) * u + (cz - az) * v;
          if (z > depth[k]) {
            depth[k] = z;
            ids[k] = i;
          }
        }
      }
    }
  }
  return { render, width, height, scale, ox, oy, depth, ids, eye, up, right, center };
}

const lerp = (a, b, f) => a + (b - a) * f;
function skyLamp(theme) {
  const [top, high, rim] = theme.sky.map(color),
    [x, y, r] = theme.sun;
  const glow = color(theme.lamp),
    rand = rng(theme.seed + 78);
  const points = range(theme.night ? 104 : 12, () => [
    rand(-48, 48),
    rand(-32, -12),
    rand(0.03, 0.094),
    rand(0.28, 1),
  ]);
  const streaks = range(15, () => [rand(-54, 54), rand(-21, -12), rand(1.2, 7.3), rand(0.035, 0.12)]);
  return function sky(u, v, out) {
    const f = clamp((v + 32) / 13),
      g = clamp((v + 19) / 9);
    const r2 = (x - u) ** 2 + (v - y) ** 2;
    let l = 0.37 * Math.exp(-r2 / 95) + 0.29 * Math.exp(-r2 / (r * r * 2));
    if (r2 < r * r) l = 1;
    for (const [sx, sy, radius, opacity] of points)
      if (r2 > r * r && Math.abs(sy - v) < radius && Math.abs(sx - u) < radius) l = opacity;
    for (const [sx, sy, w, h] of streaks)
      if (r2 > r * r && Math.abs(v - sy) < h && Math.abs(u - sx) < w) l += 0.3 * (1 - Math.abs(u - sx) / w);
    for (let c = 0; c < 3; c++) out[c] = lerp(lerp(lerp(top[c], high[c], f), rim[c], g), glow[c], clamp(l));
  };
}

function materials(faces, t, eye, light) {
  const air = mix(t.sky[1], t.sky[2], t.menu ? 0.69 : 0.41);
  return faces.map((f) => {
    const n = dot(eye, f.normal) < 0 ? f.normal.map((i) => -i) : f.normal;
    const key = Math.max(0, dot(light, n)),
      hemi = clamp(0.5 + n[1] * 0.5);
    if (f.haze) {
      const col = mix(
        f.rgb.map((i) => i * (0.68 + 0.36 * key + 0.09 * hemi)),
        air,
        f.haze,
      );
      return { lit: col, shade: col };
    }
    const shade = f.rgb.map((v, i) => v * t.ambient[i] * (0.73 + 0.26 * hemi) + [9, 6, 21][i]);
    const lit = shade.map((v, i) => v + t.direct[i] * key * (f.rgb[i] * 1.09 + 18));
    for (let j = 0; j < 3; j++) {
      shade[j] = lerp(shade[j], f.rgb[j], f.emission);
      lit[j] = lerp(lit[j], f.rgb[j], f.emission);
    }
    return { lit, shade, key };
  });
}

function shadowTest(s) {
  const offsets = range(16, (i) => [cos(i * 2.4) * Math.sqrt(i) * 0.66, sin(i * 2.4) * Math.sqrt(i) * 0.66]);
  return (x, y, z) => {
    const u = (x * s.right[0] + z * s.right[2]) * s.scale + s.ox;
    const v = s.oy - (x * s.up[0] + y * s.up[1] + z * s.up[2]) * s.scale;
    const d = x * s.eye[0] + y * s.eye[1] + z * s.eye[2] + 0.153;
    if (u < 4 || u >= s.width - 4 || v < 4 || v >= s.height - 4) return 1;
    let shadow = 0;
    for (let i = 0; i < offsets.length; i++) {
      const dx = Math.round(u + offsets[i][0]),
        dy = Math.round(v + offsets[i][1]);
      if (s.depth[dy * s.width + dx] > d) shadow++;
    }
    return 1 - shadow / offsets.length;
  };
}

function occlusion(camera) {
  const { depth, width, height, scale } = camera;
  const taps = range(32, (i) => {
    const r = (0.085 + 0.81 * ((i + 1) / 32) ** 2) * scale;
    return [Math.round(cos(i * 2.4) * r), Math.round(sin(i * 2.4) * r), r / scale];
  });
  return (x, y, d, id) => {
    let sum = 0;
    for (let i = 0; i < taps.length; i++) {
      const [dx, dy, r] = taps[i],
        u = x + dx,
        v = y + dy;
      if (u < 0 || u >= width || v < 0 || v >= height) continue;
      if (camera.ids[v * width + u] === id) continue;
      const dz = depth[v * width + u] - d;
      if (dz > r * 0.7 && dz < 1.6) sum += Math.min(1, dz / r - 0.7) * (1 - dz / 1.6);
    }
    return 1 - 0.024 * sum;
  };
}

function reflections(faces, cam) {
  const eye = cam.eye.map((n, i) => (i === 1 ? -n : n));
  const mirror = view(
    cam.width,
    cam.height,
    cam.width / cam.scale,
    [cam.center[0], -cam.center[1], cam.center[2]],
    eye,
  );
  mirror.render(faces);
  return mirror;
}

function lake(t, cam, mirror, faces, lit, shadow) {
  const [far, mid, near] = t.water.map(color),
    warm = color(t.lamp),
    rand = rng(t.seed);
  const { width, scale, up, eye, right } = cam;
  const rows = range(cam.height, () => ({}));
  for (let i = 0; i < 216; i++) {
    const x = rand(-48, 48),
      y = rand(-9, 31),
      len = rand(0.09, 1.8);
    const sy = Math.floor(cam.oy + (y - 9) * scale);
    for (let k = sy; k <= sy + 0.056 * scale; k++) {
      if (rows[k]) (rows[k].lights ??= []).push([x, len, rand(0.12, 0.48)]);
    }
  }
  // Small bands of ripples break up the inverted view without moving the shore.
  for (const row of rows) {
    row.jitter = rand(-0.05, 0.05);
    row.variation = rand(-1, 1);
  }
  return (px, py, u, v, out) => {
    const { lights, jitter, variation } = rows[py];
    const ripple =
      sin(12 * v + sin(1.3 * v + u * 0.72) * 2) + 0.6 * sin(v * 34 + u * 0.87) + variation * 0.59;
    const distance = clamp(cam.detail ? py / cam.height : (v + 9) / 33);
    const xm = Math.round(px + scale * (jitter + 0.032 * ripple));
    const ym = cam.height - py + Math.round((0.19 + 0.1 * distance) * ripple * scale);
    const k = ym * width + xm,
      idx = xm >= 0 && xm < width ? mirror.ids[k] : -1;
    const glow = clamp(1 - Math.abs((u - t.sun[0] + ripple * 0.86) / (4 + distance * 11)));
    let glint = 0.24 * glow ** 2;
    if (lights) for (const [x, l, s] of lights) if (Math.abs(x - u) < l) glint += s;
    if (glow > 0.6 && ripple > 2.01) glint += glow ** 3 * 0.5;
    const depth = (v - 9) / eye[1];
    const x = right[0] * u + eye[0] * depth,
      z = right[2] * u + eye[2] * depth;
    const light = shadow(x, 0, z);
    let reflect = 0;
    if (idx >= 0) {
      const h = ((mirror.oy - ym) / scale) * up[1] - mirror.depth[k] * eye[1];
      reflect = faces[idx].haze ? 0.16 : 0.46 - 0.017 * Math.abs(h);
      if (faces[idx].emission) reflect += 0.33;
    }
    const a = clamp(distance * 2.4),
      b = clamp((distance - 0.41) * 1.76);
    for (let c = 0; c < 3; c++) {
      const water = lerp(lerp(far[c], mid[c], a), near[c], b);
      const value = reflect > 0 ? lerp(water, lit[idx].lit[c], reflect) : water;
      out[c] = lerp(value * (0.8 + 0.2 * light) + ripple * 0.98, warm[c], clamp(glint * light));
    }
  };
}

export function render(faces, t, width, { yaw = 0, pitch = 23, span = 96, center = [0, 9, 0] } = {}) {
  const height = Math.round(width * 0.75);
  const p = rad(pitch),
    a = rad(yaw),
    eye = [sin(a) * cos(p), sin(p), cos(a) * cos(p)];
  const sun = unit(t.light ?? [Math.sign(t.sun[0]), 1.12, 0.73]);
  const cam = view(width, height, span, center, eye);
  cam.detail = span !== 96;
  cam.render(faces);
  const light = view(Math.min(4608, width * 2), Math.min(4608, width * 2), 134, [0, 6, 0], sun);
  light.render(faces, true);
  const shadow = shadowTest(light),
    ao = occlusion(cam),
    sky = skyLamp(t);
  const lit = materials(faces, t, eye, sun);
  const mirrored = reflections(faces, cam);
  const water = lake(t, cam, mirrored, faces, lit, shadow);
  const air = color(t.sky[2]);
  const pixels = Buffer.alloc(width * height * 3),
    lights = [];
  const out = [0, 0, 0],
    right = cam.right,
    up = cam.up;
  for (let py = 0, k = 0; py < height; py++) {
    const v = (py - cam.oy) / cam.scale;
    // Keep the inspection horizon fixed while orbiting an individual bank.
    const skyY = cam.detail ? (py / height) * 72 - 16 : v + 9;
    for (let px = 0; px < width; px++, k++) {
      const u = (px - cam.ox) / cam.scale,
        id = cam.ids[k],
        d = cam.depth[k];
      const y = -v * up[1] + eye[1] * d;
      if (id >= 0 && y >= 0) {
        const x = u * right[0] - v * up[0] + eye[0] * d;
        const z = u * right[2] - v * up[2] + eye[2] * d;
        const f = faces[id],
          m = lit[id];
        if (f.emission === 1) lights.push(k);
        const light = f.haze || !m.key ? 1 : shadow(x, y, z);
        const contact = f.haze || f.emission ? 1 : ao(px, py, d, id) * (0.86 + 0.14 * clamp(y * 0.63));
        const mist = f.haze ? clamp((5 - y) * 0.035) : clamp((-z - 12) * 0.018);
        for (let c = 0; c < 3; c++) {
          out[c] = lerp(lerp(m.shade[c], m.lit[c], light) * contact, air[c], mist);
        }
      } else if (skyY < -7.7) sky(u, skyY, out);
      else water(px, py, u, v + 9, out);
      for (let c = 0; c < 3; c++) {
        const value = out[c];
        pixels[3 * k + c] = Math.round(
          value > 235 ? 235 + 20 * (1 - Math.exp((235 - value) / 20)) : Math.max(0, value),
        );
      }
    }
  }
  // Scatter a little amber light around emissive glass. Use a small
  // irradiance grid so the bloom radius is constant in world units.
  const glow = new Float32Array(384 * 288);
  const size = width / 384;
  for (const k of lights) {
    const x = (k % width) / size,
      y = Math.floor(k / width) / size;
    const radius = t.night ? 9 : 6;
    for (let v = Math.max(0, Math.floor(y) - radius); v < Math.min(288, y + radius); v++) {
      for (let u = Math.max(0, Math.floor(x) - radius); u < Math.min(384, x + radius); u++) {
        glow[v * 384 + u] += Math.exp((-6 * ((v - y) ** 2 + (u - x) ** 2)) / radius ** 2) / (size * size);
      }
    }
  }
  const strength = t.night ? 9 : 5;
  for (let y = 0, k = 0; y < height; y++)
    for (let x = 0; x < width; x++, k += 3) {
      const v = y / size,
        u = x / size,
        i = Math.floor(v) * 384 + Math.floor(u);
      const f = lerp(lerp(glow[i], glow[i + 1], u % 1), lerp(glow[i + 384], glow[i + 385], u % 1), v % 1);
      if (f > 0.01) {
        pixels[k] = Math.min(255, pixels[k] + f * strength);
        pixels[k + 1] = Math.min(255, pixels[k + 1] + f * strength * 0.56);
        pixels[k + 2] = Math.min(255, pixels[k + 2] + f * strength * 0.11);
      }
    }
  return { pixels, width, height };
}
