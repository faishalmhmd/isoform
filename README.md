# Isoform

Isometric diagram studio for **networks, homes, racks, architecture — anything you want to map**,
in the spirit of [Isoflow](https://isoflow.io). No landing page: open the app and you are on the canvas.
The sample scene is a small home network.

## Features
- **Node library for networks & homes**: Internet (cloud), Router, Switch, Firewall, Server, Storage/NAS, PC, Laptop, Wi-Fi AP, Camera, Printer, Phone, House — plus generic shapes (Floor, Cube, Tower, Slab, Pyramid, Cylinder, Cone, Sphere, Stairs) and text boxes
- **Connectors**: Connect mode (toolbar) — click one node, then another, to draw a cable between them. Cables route with an isometric elbow along the grid axes, follow nodes when they move or the camera rotates, and can be selected to change color, width, or make them dashed
- **Labels**: every node can carry a label shown under it; text boxes render their text directly on the canvas
- **Drag & drop**: drag nodes from the palette onto the canvas, click to add, or drop your own image files straight onto the canvas
- **Direct manipulation**: drag to move (per-pixel), corner handle to resize, top handle to rotate; inspector for color, size, rotation, opacity and exact X/Y
- **Isometric grid canvas** (fine 60×30 diamond tiles) with zoom and toggleable grid
- **Camera (TheoTown-style)**: fixed isometric angle; rotate the view in 4 × 90° steps (South / East / North / West) — positions rotate on the grid, assets mirror, layers re-sort by depth, connectors follow
- **Scene colors**: Dark / Blueprint (blue background, white grid, single ink color for all assets) / Light presets, plus custom background, grid, floor and ink colors
- **Animation per asset**: spin, pulse, slide — with per-asset duration and a global play/pause
- **Export**: PNG (2x) and scene JSON (items + connectors); import scene JSON back (older item-only JSON still works)
- Scene auto-saves to `localStorage`

## Run
```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run preview
```

Built with Nuxt 3 + Vue 3.
