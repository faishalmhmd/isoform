# Isoform

Isometric design & animation studio — directly in the browser, no landing page.
Open the app and you are on the canvas.

## Features
- **Isometric grid canvas** with zoom, toggleable grid, and grid snapping
- **Drag & drop assets**: drag built-in assets (Cube, Tower, Slab, Pyramid, Cylinder, Cone, Sphere, Stairs) from the palette onto the canvas, click to add, or drop your own image files straight onto the canvas
- **Move / compose**: drag assets around the canvas, layer them, duplicate (`Ctrl+D`), delete (`Del`)
- **Inspector**: recolor (isometric top/left/right shading is derived from one base color), resize, rotate, opacity, exact X/Y
- **Animation per asset**: float, bounce, spin, pulse, sway, slide — with per-asset duration and a global play/pause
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
