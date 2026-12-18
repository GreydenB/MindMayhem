import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { scene, themes } from './valley.mjs';
import { render } from './renderer.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const args = process.argv.slice(2);
const preview = args.includes('--preview'),
  width = preview ? 1280 : 2400;
const yaw = Number(args.find((a) => a.startsWith('--yaw='))?.split('=')[1] ?? 0);
const focus = args.find((a) => a === '--left' || a === '--right');
if (!Number.isFinite(yaw)) throw new Error('Expected yaw in degrees');
if ((yaw || focus) && !preview) throw new Error('Use --preview for alternate camera angles');
const folder = preview ? '.forethought-dev/lake-review' : 'public/art/lakes';
mkdirSync(folder, { recursive: true });
const list = args.filter((a) => !a.startsWith('--'));
for (const name of list.length ? list : Object.keys(themes)) {
  if (!Object.hasOwn(themes, name)) throw new Error('Unknown lake ' + name);
  const theme = themes[name],
    faces = scene(theme);
  console.time(name);
  const side = focus === '--left' ? -1 : 1;
  const camera = focus
    ? {
        yaw,
        pitch: 30,
        span: theme.menu ? 85 : 62,
        center: [side * 37, theme.menu ? 11 : 12.9, theme.menu ? 6 : 4],
      }
    : { yaw };
  // For close-ups, remove the distant ridges so the orbit can see the back of each structure.
  const visible = focus ? faces.filter((f) => !f.haze && side * f.a[0] > 0) : faces;
  const raw = render(visible, theme, preview ? width : width * 1.5, camera);
  const photo = sharp(raw.pixels, { raw: { width: raw.width, height: raw.height, channels: 3 } });
  if (preview)
    await photo.png().toFile(folder + '/' + name + (focus?.slice(1) ?? '') + (yaw ? '_' + yaw : '') + '.png');
  else {
    for (const w of [width, 960])
      await photo
        .clone()
        .resize(w)
        .webp({ quality: 90, effort: 5 })
        .toFile(folder + '/' + name + (w === width ? '' : '-small') + '.webp');
  }
  console.log(visible.length + ' triangles');
  console.timeEnd(name);
}
