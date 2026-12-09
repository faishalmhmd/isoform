# Isoform

Isometric design & animation studio — directly in the browser, no landing page.
Open the app and you are on the canvas.

## Features
- **Isometric grid canvas** (fine 60×30 diamond tiles) with zoom and toggleable grid. Movement and sizing are **per-pixel** — no snapping — and a selected asset can be manipulated directly with the cursor: drag to move, drag its corner handle to resize, drag its top handle to rotate
- **Drag & drop assets**: drag built-in assets (Floor, Cube, Tower, Slab, Pyramid, Cylinder, Cone, Sphere, Stairs) from the palette onto the canvas, click to add, or drop your own image files straight onto the canvas. Floor tiles are sent to the back automatically, and a toggleable scene floor plane (with its own color) can be switched on in Scene Colors
- **Move / compose**: drag assets around the canvas, layer them, duplicate (`Ctrl+D`), delete (`Del`)
- **Inspector**: recolor (isometric top/left/right shading is derived from one base color), resize, rotate, opacity, exact X/Y
- **Animation per asset**: spin, pulse, slide — with per-asset duration and a global play/pause
- **Camera (TheoTown-style)**: fixed isometric angle; rotate the view in 4 × 90° steps (South / East / North / West). Asset positions rotate on the iso grid around the scene centre, assets mirror to show their other side, and layers re-sort by depth
- **Scene colors**: Dark / Blueprint (blue background, white grid, single ink color for all assets) / Light presets, plus custom background, grid and ink colors
- **Export**: PNG (2x) and scene JSON; import scene JSON back
- Scene auto-saves to `localStorage`

## Run
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run preview
```

Built with Nuxt 3 + Vue 3.
