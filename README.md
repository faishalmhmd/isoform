# Isoform

Isometric design & animation studio — directly in the browser, no landing page.
Open the app and you are on the canvas.

## Features
- **Isometric grid canvas** with zoom, toggleable grid, and grid snapping
- **Drag & drop assets**: drag built-in assets (Cube, Tower, Slab, Pyramid, Cylinder, Cone, Sphere, Stairs) from the palette onto the canvas, click to add, or drop your own image files straight onto the canvas
- **Move / compose**: drag assets around the canvas, layer them, duplicate (`Ctrl+D`), delete (`Del`)
- **Inspector**: recolor (isometric top/left/right shading is derived from one base color), resize, rotate, opacity, exact X/Y
- **Animation per asset**: float, spin, pulse, sway, slide — with per-asset duration and a global play/pause
- **Camera**: angle + tilt sliders with Normal / Tilted / Top Down / Front presets — the whole scene re-angles, dragging still tracks the pointer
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
