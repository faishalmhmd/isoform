// Connector auto-routing, Isoflow-style: A* pathfinding over the iso lattice
// (the `pathfinding` library) with item footprints as obstacles, and Paper.js
// geometry for path simplification and label placement.
import PF from 'pathfinding'
// @ts-ignore — no bundled types for the paper-core subpath
import paper from 'paper/dist/paper-core'
import { GRID_W, GRID_H, type Connector, type Item } from '~/lib/core'

const HW = GRID_W / 2, HH = GRID_H / 2
const OFF = 64, SIZE = 200

function anchorOf(item: Item) { return { x: item.x + item.size / 2, y: item.y + item.size * 0.75 } }
function toLattice(x: number, y: number) { return { i: (x / HW + y / HH) / 2, j: (y / HH - x / HW) / 2 } }
function fromLattice(i: number, j: number) { return { x: (i - j) * HW, y: (i + j) * HH } }

export interface RouteResult { d: string, mid: { x: number, y: number } }

const cache = new Map<string, RouteResult | null>()
export function autoRoute(items: Item[], conn: Connector): RouteResult | null {
  const from = items.find(i => i.id === conn.from), to = items.find(i => i.id === conn.to)
  if (!from || !to) return null
  const key = conn.id + '|' + items.map(i => `${i.id}:${i.x},${i.y},${i.size}`).join('|')
  if (cache.has(key)) return cache.get(key)!
  if (cache.size > 200) cache.clear()
  const result = computeRoute(items, from, to)
  cache.set(key, result)
  return result
}

function computeRoute(items: Item[], from: Item, to: Item): RouteResult | null {
  const a = anchorOf(from), b = anchorOf(to)
  const la = toLattice(a.x, a.y), lb = toLattice(b.x, b.y)
  const grid = new PF.Grid(SIZE, SIZE)
  // Block the ground squares of every other solid item (floors/zones are
  // ground, cables run over them freely), with a small breathing margin.
  for (const it of items) {
    if (it.id === from.id || it.id === to.id || it.type === 'floor' || it.type === 'zone') continue
    const c = toLattice(it.x + it.size / 2, it.y + it.size * 0.75)
    const half = Math.max(1, Math.round(it.size / GRID_W)) / 2 + 0.6
    const i0 = Math.max(0, Math.floor(c.i - half + OFF)), i1 = Math.min(SIZE - 1, Math.ceil(c.i + half + OFF))
    const j0 = Math.max(0, Math.floor(c.j - half + OFF)), j1 = Math.min(SIZE - 1, Math.ceil(c.j + half + OFF))
    for (let x = i0; x <= i1; x++) for (let y = j0; y <= j1; y++) {
      const ci = x - OFF + 0.5, cj = y - OFF + 0.5
      if (Math.abs(ci - c.i) < half && Math.abs(cj - c.j) < half) grid.setWalkableAt(x, y, false)
    }
  }
  const sx = Math.floor(la.i) + OFF, sy = Math.floor(la.j) + OFF
  const tx = Math.floor(lb.i) + OFF, ty = Math.floor(lb.j) + OFF
  if (sx < 0 || sy < 0 || tx < 0 || ty < 0 || sx >= SIZE || sy >= SIZE || tx >= SIZE || ty >= SIZE) return null
  grid.setWalkableAt(sx, sy, true); grid.setWalkableAt(tx, ty, true)
  const path = new PF.AStarFinder({ allowDiagonal: false, dontCrossCorners: true }).findPath(sx, sy, tx, ty, grid)
  if (!path || path.length < 2) return null
  const pts = [a, ...path.slice(1, -1).map(([x, y]) => fromLattice(x - OFF + 0.5, y - OFF + 0.5)), b]
  try {
    if (!paper.project) paper.setup(new paper.Size(1600, 1000))
    const pp = new paper.Path({ segments: pts.map(p => new paper.Point(p.x, p.y)) })
    pp.simplify(2.5)
    const mid = pp.getPointAt(pp.length / 2)
    const out: RouteResult = { d: pp.pathData, mid: { x: mid.x, y: mid.y } }
    pp.remove()
    return out
  } catch {
    const mid = pts[Math.floor(pts.length / 2)]
    return { d: pts.map((p, i) => `${i ? 'L' : 'M'} ${p.x} ${p.y}`).join(' '), mid }
  }
}
