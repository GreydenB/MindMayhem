# Lake backgrounds

The dashboard and games use pre-rendered WebP files from `public/art/lakes`. The renderer runs offline and adds no dependencies to the application.

## Rebuilding the artwork

Run these commands from the project root with Node 22 or newer. Only the offline encoder needs Sharp. Skip the first command if Sharp is already available.

```sh
npm install --prefix tools/lakes --no-save --no-package-lock sharp@0.35.5
node tools/lakes/render.mjs
```

To rebuild only the dashboard, run `node tools/lakes/render.mjs menu menu-narrow`. Each composition is exported at 2400 × 1800 and 960 × 720. The narrow composition shrinks the keep and adjusts the placement of the landmarks around the featured card on screens up to 1620 pixels wide.

## Inspecting geometry

Preview renders are PNG files under `.forethought-dev/lake-review`. Select one bank and rotate the camera to inspect the structures without the far ridges blocking the view.

```sh
node tools/lakes/render.mjs --preview menu menu-narrow jade honey
node tools/lakes/render.mjs --preview --right --yaw=-46 menu
node tools/lakes/render.mjs --preview --left --yaw=-24 menu jade honey
node tools/lakes/render.mjs --preview --left --yaw=40 menu jade honey
node tools/lakes/render.mjs --preview --left --yaw=104 menu jade honey
```

## Scene construction

- `mesh.mjs` builds triangle meshes in metres with Y pointing up. Objects inherit their parent transform.
- `architecture.mjs` supplies shared meshes such as arches, windows, towers, boats and pines. Water is at Y = 0.
- `town.mjs` builds cottages, churches, market halls and fortifications.
- `lakeside.mjs` lays out the game environments. Each road and its verge share terrain vertices. In the theme settings, -1 selects the west bank, 1 the east bank and 0 omits the bridge.
- `highlands.mjs` builds the dashboard's clifftop citadel, waterfall and terraced harbor town.
- `valley.mjs` defines lighting, materials, seeded landforms, planting and placement on both banks. Keep the central lake clear for game panels.
- `renderer.mjs` rasterizes the world from the camera, a directional light and a mirrored camera beneath the lake. It combines depth, flat normals, ambient occlusion, atmospheric haze, water and light from windows.
- `render.mjs` supersamples each production view and encodes the two sizes.

Game assignments and sky extension colors live in `src/components/Landscape.tsx`. When changing the zenith of a scene, update the corresponding mobile sky color there.
