# Isoform

Isometric diagram studio for **networks, homes, racks, architecture — anything you want to map**,
in the spirit of [Isoflow](https://isoflow.io). No landing page: open the app and you are on the canvas.
The sample scene is a small home network.

## Features
- **Node library for networks & homes**: Internet (cloud), Router, Switch, Firewall, Server, Storage/NAS, PC, Laptop, Wi-Fi AP, Camera, Printer, Phone, House — plus generic shapes (Floor, Cube, Tower, Slab, Pyramid, Cylinder, Cone, Sphere, Stairs) and text boxes
- **Connectors**: Connect mode (toolbar) — click one node, then another, to draw a cable between them. Cables route with an isometric elbow along the grid axes, follow nodes when they move or the camera rotates, and can be selected to change color, width, or make them dashed
- **Labels**: every node can carry a label shown under it; text boxes render their text directly on the canvas
- **Drag & drop**: drag nodes from the palette onto the canvas, click to add, or drop your own image files straight onto the canvas
- **Grid-locked movement**: items snap to the isometric lattice with a size-parity phase correction, so a node's base diamond always lands exactly on the drawn grid lines — never half a cell off. Sizes of grid items snap to whole cells (×60px)
- **Direct manipulation**: drag to move (grid-snapped), corner handle to resize, top handle to rotate — and **right-click any item or cable** for its adjust menu (label, color, size, rotation, opacity, animation, flip, layer, duplicate, delete)
- **Isometric grid canvas** (fine 60×30 diamond tiles) with zoom and toggleable grid. All sprites are drawn at exactly the grid's 2:1 angle
- **Camera rotation**: rotate the whole scene in 4 × 90° steps around the scene's own centre — positions re-snap to the grid, sprites mirror, layers re-sort by depth, connectors follow. Items can also be flipped individually
- **UI**: shadcn-vue components (Button, Input, Label, Slider, Switch, Separator on reka-ui) + Tailwind v4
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

Built with Nuxt 3 + Vue 3. Architecture mirrors Isoflow's stack (adapted to
Vue): Pinia stores split into a serializable model store and an ephemeral UI
store, GSAP for camera/zoom animation, Paper.js geometry + the `pathfinding`
library (A*) for connector auto-routing, chroma-js for colour work, Zod
schemas validating imported projects and saved scenes, and shadcn-vue UI
components. Rendering is DOM + SVG with a hand-rolled isometric projection
(`lib/core.ts`).

## Asset credits

- Forklift and Truck sprites: vectorised from CC0 (public domain) 3D models by 3DAssets.dev ("Pixel Modern Supermarket" forklift + delivery lorry), rendered at the app isometric angle and traced to SVG; fills are bound to the item colour shades.
- Hall, Workshop, Bungalow, Cottage, Townhouse, and Garage House sprites: vectorised the same way from CC0 (public domain) 3D models by 3DAssets.dev (Voxel City Districts, Timber House, and Reclamation shed sets); fills are bound to the item colour shades.
