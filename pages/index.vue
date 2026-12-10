<script setup lang="ts">
import { toPng } from 'html-to-image'
import { MousePointer2, Link2, Type, RotateCcw, RotateCw, ImageDown, Play, Pause, LayoutGrid, Maximize, Plus, Minus, Trash2, ArrowLeft, Pencil, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { storeToRefs } from 'pinia'
import gsap from 'gsap'
import chroma from 'chroma-js'
import { useModelStore } from '~/stores/model'
import { useUiStore } from '~/stores/ui'
import { GRID_W, GRID_H, GRID_TYPES, uid, snapPos, snapFor, snapItem, sample, onSizeChanged, type Anim, type Item, type Connector, type View } from '~/lib/core'
import { projectSchema, itemArraySchema, connectorArraySchema } from '~/lib/schema'
import { autoRoute } from '~/lib/routing'


const PALETTE_NETWORK = [
  { type: 'cloud', name: 'Internet', color: '#7d8bff' },
  { type: 'router', name: 'Router', color: '#6c7cff' },
  { type: 'switch', name: 'Switch', color: '#5d6fe0' },
  { type: 'firewall', name: 'Firewall', color: '#7683e8' },
  { type: 'server', name: 'Server', color: '#6673d9' },
  { type: 'storage', name: 'Storage / NAS', color: '#8290f2' },
  { type: 'desktop', name: 'PC', color: '#7180ee' },
  { type: 'laptop', name: 'Laptop', color: '#5a68d2' },
  { type: 'wifi', name: 'Wi-Fi AP', color: '#7689f5' },
  { type: 'camera', name: 'Camera', color: '#7c88ab' },
  { type: 'printer', name: 'Printer', color: '#9aa5c4' },
  { type: 'phone', name: 'Phone', color: '#6f7de6' },
  { type: 'house', name: 'House', color: '#7a86e0' }
]
const PALETTE_SCENE = [
  { type: 'warehouse', name: 'Warehouse', color: '#6673d9' },
  { type: 'hall', name: 'Hall', color: '#5d6fe0' },
  { type: 'shed', name: 'Workshop', color: '#7683e8' },
  { type: 'bungalow', name: 'Bungalow', color: '#7a86e0' },
  { type: 'cottage', name: 'Cottage', color: '#8290f2' },
  { type: 'townhouse', name: 'Townhouse', color: '#6673d9' },
  { type: 'garagehouse', name: 'Garage House', color: '#7180ee' },
  { type: 'person', name: 'Person', color: '#5a68d2' },
  { type: 'forklift', name: 'Forklift', color: '#7683e8' },
  { type: 'truck', name: 'Truck', color: '#7180ee' },
  { type: 'rack', name: 'Storage Rack', color: '#7d8bff' },
  { type: 'pallet', name: 'Pallet', color: '#8c9bff' },
  { type: 'boxes', name: 'Boxes', color: '#8290f2' },
  { type: 'container', name: 'Container', color: '#6c7cff' },
  { type: 'barrel', name: 'Barrel', color: '#7689f5' }
]
const PALETTE_SHAPES = [
  { type: 'floor', name: 'Floor', color: '#8c9bff' },
  { type: 'cube', name: 'Cube', color: '#6c7cff' },
  { type: 'tower', name: 'Tower', color: '#5d6fe0' },
  { type: 'slab', name: 'Slab', color: '#7d8bff' },
  { type: 'pyramid', name: 'Pyramid', color: '#6673d9' },
  { type: 'cylinder', name: 'Cylinder', color: '#7180ee' },
  { type: 'cone', name: 'Cone', color: '#5a68d2' },
  { type: 'stairs', name: 'Stairs', color: '#7683e8' },
  { type: 'zone', name: 'Zone', color: '#6c7cff' },
  { type: 'text', name: 'Text Box', color: '#3c4a7a' }
]
const PALETTE = [...PALETTE_NETWORK, ...PALETTE_SCENE, ...PALETTE_SHAPES]
const NETWORK_TYPES = new Set(PALETTE_NETWORK.map(p => p.type))
const SCENE_TYPES = new Set(PALETTE_SCENE.map(p => p.type))
const ANIMS: Anim[] = ['none', 'spin', 'pulse', 'slide']
const model = useModelStore()
const ui = useUiStore()
const { views, activeViewId, items, connectors, bgColor, gridColor, sceneFloor, floorColor, mono, inkColor, cornerRadius } = storeToRefs(model)
const { selectedId, selectedConnId, mode, connectSource, ctx, playing, showGrid, zoom, camDir } = storeToRefs(ui)
const activeView = computed(() => views.value.find(v => v.id === activeViewId.value) || views.value[0])

function persistView() { const v = activeView.value; if (v) { v.items = items.value; v.connectors = connectors.value } }
function loadView(v: View) { items.value = v.items; connectors.value = v.connectors; selectedId.value = null; selectedConnId.value = null; connectSource.value = null; ctx.value = null }
function switchView(id: string) { if (id === activeViewId.value) return; persistView(); activeViewId.value = id; loadView(activeView.value) }
function createView() {
  const name = window.prompt('Name for the new view', `View ${views.value.length + 1}`); if (name === null) return
  persistView()
  const v: View = { id: uid(), name: name || `View ${views.value.length + 1}`, items: [], connectors: [] }
  views.value.push(v); activeViewId.value = v.id; loadView(v)
}
function deleteView(id: string) {
  if (views.value.length <= 1 || !window.confirm('Delete this view and its whole diagram?')) return
  views.value = views.value.filter(v => v.id !== id)
  if (activeViewId.value === id) { activeViewId.value = views.value[0].id; loadView(views.value[0]) }
}
function connCount(id: string) { return connectors.value.filter(c => c.from === id || c.to === id).length }
const selected = computed(() => items.value.find(i => i.id === selectedId.value) || null)
const selectedConn = computed(() => connectors.value.find(c => c.id === selectedConnId.value) || null)
function anchorOf(item: Item) { return { x: item.x + item.size / 2, y: item.y + item.size * 0.75 } }
function connBend(c: Connector) {
  const a = items.value.find(i => i.id === c.from), b = items.value.find(i => i.id === c.to)
  if (!a || !b) return null
  const p = anchorOf(a), q = anchorOf(b)
  if (c.style === 'curve') {
    const c1 = curveControls(p, q)[0], c2 = curveControls(p, q)[1]
    return { x: (p.x + 3 * c1.x + 3 * c2.x + q.x) / 8, y: (p.y + 3 * c1.y + 3 * c2.y + q.y) / 8 }
  }
  if (c.style === 'auto') { const r = autoRoute(items.value, c); if (r) return r.mid }
  const dx = q.x - p.x, dy = q.y - p.y
  return { x: p.x + (dx / GRID_W + dy / GRID_H) / 2 * GRID_W, y: p.y + (dx / GRID_W + dy / GRID_H) / 2 * GRID_H }
}
function curveControls(p: { x: number, y: number }, q: { x: number, y: number }) {
  const dx = q.x - p.x, dy = q.y - p.y
  const dist = Math.hypot(dx, dy) || 1
  const px = -dy / dist * dist * 0.22, py = dx / dist * dist * 0.22
  return [{ x: p.x + dx * 0.3 + px, y: p.y + dy * 0.3 + py }, { x: p.x + dx * 0.7 + px, y: p.y + dy * 0.7 + py }]
}
function connPath(c: Connector) {
  const a = items.value.find(i => i.id === c.from), b = items.value.find(i => i.id === c.to)
  if (!a || !b) return ''
  const p = anchorOf(a), q = anchorOf(b)
  if (c.style === 'curve') { const [c1, c2] = curveControls(p, q); return `M ${p.x} ${p.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${q.x} ${q.y}` }
  if (c.style === 'auto') { const r = autoRoute(items.value, c); if (r) return r.d }
  const bend = connBend(c)!
  return `M ${p.x} ${p.y} L ${bend.x} ${bend.y} L ${q.x} ${q.y}`
}
// right-click adjust menu (item or connector) — replaces the sidebar inspector
const ctxItem = computed(() => ctx.value?.kind === 'item' ? items.value.find(i => i.id === ctx.value!.id) || null : null)
const ctxConn = computed(() => ctx.value?.kind === 'conn' ? connectors.value.find(c => c.id === ctx.value!.id) || null : null)
function clearSelection() { selectedId.value = null; selectedConnId.value = null; connectSource.value = null; ctx.value = null }
const ctxStyle = computed(() => ctx.value ? { left: Math.max(4, Math.min(ctx.value.x, window.innerWidth - 284)) + 'px', top: Math.max(4, Math.min(ctx.value.y, window.innerHeight - 580)) + 'px' } : {})

function connEnds(c: Connector) {
  const a = items.value.find(i => i.id === c.from), b = items.value.find(i => i.id === c.to)
  return a && b ? { p: anchorOf(a), q: anchorOf(b) } : null
}
const camAnimating = ref(false)
const worldEl = ref<HTMLElement | null>(null)
const gridEl = ref<HTMLElement | null>(null)
// Camera rotation: the camera ANGLE itself is animated. theta sweeps
// continuously from 0 to -/+90 degrees and every frame each item's anchor is
// placed by the true orbit projection M(t) = D * Rot(t) * D^-1 (D = diag(2,1)).
// The ground (grid layer, scene floor, floor/zone items) is transformed by the
// same matrix, so the whole world turns coherently. Device sprites are never
// sheared (that read as "stretching") — they ride the orbit as upright
// billboards and mirror once at the halfway angle, like 2D iso games do —
// unless the item follows the camera, in which case it never mirrors.
// Rotation is around the current view centre snapped to the lattice, and the
// end state uses the exact discrete transform: no drift over 4 clicks.
function rotateCamera(step: 1 | -1) {
  if (!items.value.length || camAnimating.value) return
  camDir.value = (camDir.value + step + 4) % 4
  const wrap = stageWrap.value
  const viewCx = wrap ? (wrap.scrollLeft + wrap.clientWidth / 2) / zoom.value : 810
  const viewCy = wrap ? (wrap.scrollTop + wrap.clientHeight / 2) / zoom.value : 495
  const C = snapPos(viewCx, viewCy)
  const finals = items.value.map(item => {
    const a = anchorOf(item)
    const dx = a.x - C.x, dy = a.y - C.y
    return { item, x: (step === 1 ? C.x + 2 * dy : C.x - 2 * dy) - item.size / 2, y: (step === 1 ? C.y - dx / 2 : C.y + dx / 2) - item.size * .75 }
  })
  const applyPositions = () => {
    for (const f of finals) { f.item.x = f.x; f.item.y = f.y }
    items.value.sort((a, b) => (a.y + a.size / 2) - (b.y + b.size / 2))
  }
  const world = worldEl.value
  if (!world) { applyPositions(); for (const f of finals) if (!f.item.followCam) f.item.mirrored = !f.item.mirrored; return }
  const starts = items.value.map(item => anchorOf(item))
  const ground = Array.from(world.querySelectorAll<HTMLElement>('.orbit-ground, .orbit-ground-item'))
  for (const el of ground) if (el.classList.contains('orbit-ground')) el.style.transformOrigin = `${C.x}px ${C.y}px`
  camAnimating.value = true
  const o = { deg: 0 }
  let mirrored = false
  gsap.to(o, {
    deg: -step * 90, duration: 0.45, ease: 'power2.inOut',
    onUpdate: () => {
      const t = o.deg * Math.PI / 180, cos = Math.cos(t), sin = Math.sin(t)
      const a = cos, b = sin / 2, c = -2 * sin, d = cos
      items.value.forEach((item, idx) => {
        const s = starts[idx], dx = s.x - C.x, dy = s.y - C.y
        const nx = C.x + a * dx + c * dy, ny = C.y + b * dx + d * dy
        item.x = nx - item.size / 2; item.y = ny - item.size * .75
      })
      const m = `matrix(${a}, ${b}, ${c}, ${d}, 0, 0)`
      for (const el of ground) el.style.transform = m
      if (!mirrored && Math.abs(o.deg) >= 45) { mirrored = true; for (const it of items.value) if (!it.followCam) it.mirrored = !it.mirrored }
    },
    onComplete: () => {
      applyPositions()
      for (const el of ground) el.style.transform = ''
      camAnimating.value = false
    }
  })
}
// One right-button gesture for the whole stage, decided on release:
// - press + move (>6px) = pan the camera, even when the press starts on an
//   item (the old wiring opened the item menu on press, so pan never started)
// - press + release without moving on an item/connector = its adjust menu
// - press + release on empty canvas = clear the selection state
// The browser context menu is suppressed on the stage throughout.
let rGesture: { startX: number, startY: number, sl: number, st: number, pending: { kind: 'item' | 'conn', id: string } | null, panned: boolean } | null = null
const panning = ref(false)
function onStagePointerDown(e: PointerEvent) {
  if (e.button !== 2) return
  const t = e.target as HTMLElement
  if (t.closest('button') || t.closest('input') || t.closest('select') || t.closest('textarea')) return
  const itemEl = t.closest('[data-item-id]') as HTMLElement | null
  const connEl = t.closest('[data-conn-id]') as unknown as SVGElement | null
  rGesture = { startX: e.clientX, startY: e.clientY, sl: stageWrap.value?.scrollLeft || 0, st: stageWrap.value?.scrollTop || 0, pending: itemEl?.dataset.itemId ? { kind: 'item', id: itemEl.dataset.itemId } : connEl?.dataset.connId ? { kind: 'conn', id: connEl.dataset.connId } : null, panned: false }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onStagePointerMove(e: PointerEvent) {
  if (!rGesture || !stageWrap.value) return
  const dx = e.clientX - rGesture.startX, dy = e.clientY - rGesture.startY
  if (!rGesture.panned && Math.hypot(dx, dy) > 6) { rGesture.panned = true; panning.value = true; ctx.value = null }
  if (rGesture.panned) { stageWrap.value.scrollLeft = rGesture.sl - dx; stageWrap.value.scrollTop = rGesture.st - dy }
}
function onStagePointerUp(e: PointerEvent) {
  if (e.button !== 2 || !rGesture) return
  const g = rGesture; rGesture = null; panning.value = false
  if (g.panned) return
  if (g.pending?.kind === 'item') { selectedId.value = g.pending.id; selectedConnId.value = null; ctx.value = { kind: 'item', id: g.pending.id, x: e.clientX, y: e.clientY } }
  else if (g.pending?.kind === 'conn') { selectedConnId.value = g.pending.id; selectedId.value = null; ctx.value = { kind: 'conn', id: g.pending.id, x: e.clientX, y: e.clientY } }
  else clearSelection()
}
function onStageCtx(e: MouseEvent) { e.preventDefault() }
const THEME_PRESETS = [
  { name: 'Isoflow', bg: '#eceff4', grid: '#aebdd6', mono: false, ink: '#123a7a' },
  { name: 'Dark', bg: '#12151d', grid: '#8c9bff', mono: false, ink: '#eaf6ff' },
  { name: 'Blueprint', bg: '#0a3a8a', grid: '#ffffff', mono: true, ink: '#eaf6ff' },
  { name: 'Light', bg: '#eef1f6', grid: '#5b6b8c', mono: false, ink: '#123a7a' }
]
function applyTheme(p: typeof THEME_PRESETS[number]) { bgColor.value = p.bg; gridColor.value = p.grid; mono.value = p.mono; inkColor.value = p.ink }
function applyMonotone() { for (const i of items.value) { const def = PALETTE.find(p => p.type === i.type); if (def && i.type !== 'image') i.color = def.color } }
// Corner radius: one knob driving the shadcn --radius token (all UI chrome),
// image/text rounding on canvas, and the rounded joins on sprite base plates.
function applyRadius() { document.documentElement.style.setProperty('--radius', cornerRadius.value + 'px') }
watch(cornerRadius, applyRadius)
function effColor(item: Item) { return mono.value ? inkColor.value : item.color }
const labelColor = computed(() => chroma(bgColor.value).luminance() > 0.45 ? '#182238' : '#eef0f7')
function hexA(hex: string, alpha: number) {
  const n = hex.replace('#', ''); const num = parseInt(n.length === 3 ? n.split('').map(c => c + c).join('') : n, 16)
  return `rgba(${num >> 16},${(num >> 8) & 255},${num & 255},${alpha})`
}
const dropActive = ref(false)
const stageWrap = ref<HTMLElement | null>(null)
const stageEl = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const importInput = ref<HTMLInputElement | null>(null)

onMounted(() => {
  try {
    const fix = (arr: any[]) => arr.map((i: any) => { const it = { ...i, anim: ['bounce', 'float', 'sway'].includes(i.anim) ? 'none' : i.anim }; snapItem(it); return it })
    const raw3 = localStorage.getItem('isoform-scene-v3')
    if (raw3) {
      const parsed = JSON.parse(raw3)
      const proj = projectSchema.safeParse(parsed)
      if (proj.success) {
        const data = proj.data as { views: View[], activeViewId: string }
        data.views.forEach(v => { v.items = fix(v.items || []) as Item[] })
        views.value = data.views
        activeViewId.value = data.views.some(v => v.id === data.activeViewId) ? data.activeViewId : data.views[0].id
        loadView(activeView.value)
      }
    } else {
      const raw2 = localStorage.getItem('isoform-scene-v2')
      if (raw2) {
        const parsed = JSON.parse(raw2)
        if (parsed && Array.isArray(parsed.items) && parsed.items.length) {
          items.value = fix(parsed.items); connectors.value = Array.isArray(parsed.connectors) ? parsed.connectors : []
          views.value = [{ id: uid(), name: 'Network Overview', items: items.value, connectors: connectors.value }]; activeViewId.value = views.value[0].id
        }
      }
    }
  } catch {}
  window.addEventListener('keydown', onKey)
  applyRadius()
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch([items, connectors, views, activeViewId], () => { try { persistView(); localStorage.setItem('isoform-scene-v3', JSON.stringify({ views: views.value, activeViewId: activeViewId.value })) } catch {} }, { deep: true })

function onKey(e: KeyboardEvent) {
  const inField = /INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement)?.tagName || '')
  if (e.key === 'Escape') { connectSource.value = null; selectedConnId.value = null; ctx.value = null }
  if ((e.key === 'Delete' || e.key === 'Backspace') && !inField) { if (selectedConn.value) removeSelectedConn(); else removeSelected() }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selected.value) { e.preventDefault(); duplicateSelected() }
}

function addAsset(type: string, x = 720, y = 420, src?: string, name?: string) {
  const def = PALETTE.find(p => p.type === type)
  const size = type === 'image' ? 160 : type === 'zone' ? 360 : (type === 'warehouse' || type === 'hall' || type === 'shed') ? 240 : (type === 'container' || type === 'truck' || type === 'bungalow' || type === 'cottage' || type === 'townhouse' || type === 'garagehouse') ? 180 : 120
  const p = snapFor(x, y, size)
  const item: Item = { id: uid(), type, name: name || def?.name || 'Image', x: p.x, y: p.y, size, rotation: 0, opacity: 1, color: def?.color || '#6c7cff', anim: 'none', duration: 2.4, src, notes: '', fields: [], label: type === 'text' ? 'Text' : type === 'zone' ? 'Zone' : ((NETWORK_TYPES.has(type) || SCENE_TYPES.has(type)) ? (def?.name || '') : '') }
  if (type === 'floor' || type === 'zone') items.value.unshift(item); else items.value.push(item)
  selectedId.value = item.id; selectedConnId.value = null; return item
}
function onPaletteDrag(e: DragEvent, type: string) { e.dataTransfer?.setData('application/x-isoform', type); e.dataTransfer!.effectAllowed = 'copy' }
function stagePoint(e: { clientX: number, clientY: number }) {
  const el = stageEl.value!; const r = el.getBoundingClientRect()
  return { x: (e.clientX - r.left) / zoom.value, y: (e.clientY - r.top) / zoom.value }
}
async function readImageFiles(files: FileList | File[], at?: { x: number, y: number }) {
  let i = 0
  for (const f of Array.from(files)) {
    if (!f.type.startsWith('image/')) continue
    const src = await new Promise<string>(res => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f) })
    addAsset('image', (at?.x || 720) + i * 60, (at?.y || 420) + i * 30, src, f.name.replace(/\.[^.]+$/, ''))
    i++
  }
}
function onDrop(e: DragEvent) {
  dropActive.value = false
  const p = stagePoint(e)
  if (e.dataTransfer?.files?.length) { readImageFiles(e.dataTransfer.files, { x: p.x - 60, y: p.y - 60 }); return }
  const type = e.dataTransfer?.getData('application/x-isoform')
  if (type) addAsset(type, p.x - 60, p.y - 60)
}

// move items on canvas — delta-based, so dragging still tracks the pointer when the camera is angled/tilted
let drag: { id: string, startClientX: number, startClientY: number, startX: number, startY: number } | null = null
function onItemDown(e: PointerEvent, item: Item) {
  if (e.button === 2 || camAnimating.value) return
  ctx.value = null
  selectedId.value = item.id; selectedConnId.value = null
  if (mode.value === 'connect') {
    if (item.type === 'floor' || item.type === 'text' || item.type === 'zone') return
    if (!connectSource.value) { connectSource.value = item.id; return }
    if (connectSource.value === item.id) { connectSource.value = null; return }
    if (!connectors.value.some(c => (c.from === connectSource.value && c.to === item.id) || (c.from === item.id && c.to === connectSource.value))) {
      connectors.value.push({ id: uid(), from: connectSource.value, to: item.id, color: '#8c9bff', width: 2.5, dashed: false, style: 'elbow', flow: true })
    }
    connectSource.value = item.id
    return
  }
  drag = { id: item.id, startClientX: e.clientX, startClientY: e.clientY, startX: item.x, startY: item.y }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onItemMove(e: PointerEvent, item: Item) {
  if (!drag || drag.id !== item.id) return
  const p = snapFor(drag.startX + (e.clientX - drag.startClientX) / zoom.value, drag.startY + (e.clientY - drag.startClientY) / zoom.value, item.size)
  item.x = p.x; item.y = p.y
}
function onItemUp() { drag = null }

// Isometric resize via the corner handle: the pointer's movement is projected
// onto the grid's edge direction (2,1) — dSize = 0.8*dx + 0.4*dy — so the
// footprint grows cell by cell along the iso axes instead of in raw screen
// pixels. The diamond's top vertex stays anchored while it grows.
let manip: { id: string, startClientX: number, startClientY: number, startSize: number, topX: number, topY: number } | null = null
function onHandleDown(e: PointerEvent, item: Item) {
  e.stopPropagation(); selectedId.value = item.id
  manip = { id: item.id, startClientX: e.clientX, startClientY: e.clientY, startSize: item.size, topX: item.x + item.size / 2, topY: item.y + item.size / 2 }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onHandleMove(e: PointerEvent, item: Item) {
  if (!manip || manip.id !== item.id) return
  const dx = (e.clientX - manip.startClientX) / zoom.value, dy = (e.clientY - manip.startClientY) / zoom.value
  const raw = manip.startSize + 0.8 * dx + 0.4 * dy
  const size = GRID_TYPES.has(item.type) ? Math.max(GRID_W, Math.min(720, Math.round(raw / GRID_W) * GRID_W)) : Math.max(24, Math.min(800, Math.round(raw)))
  if (size === item.size) return
  item.size = size
  item.x = manip.topX - size / 2; item.y = manip.topY - size / 2
  snapItem(item)
}
function onHandleUp() { manip = null }

function removeSelected() { if (!selected.value) return; const id = selectedId.value; connectors.value = connectors.value.filter(c => c.from !== id && c.to !== id); items.value = items.value.filter(i => i.id !== id); selectedId.value = null; ctx.value = null; if (connectSource.value === id) connectSource.value = null }
function removeSelectedConn() { if (!selectedConn.value) return; connectors.value = connectors.value.filter(c => c.id !== selectedConnId.value); selectedConnId.value = null; ctx.value = null }
function duplicateSelected() { if (!selected.value) return; const c = { ...selected.value, id: uid(), x: selected.value.x + GRID_W, y: selected.value.y + GRID_H }; snapItem(c); items.value.push(c); selectedId.value = c.id }
function moveLayer(dir: 1 | -1) {
  const idx = items.value.findIndex(i => i.id === selectedId.value); const to = idx + dir
  if (idx < 0 || to < 0 || to >= items.value.length) return
  const [it] = items.value.splice(idx, 1); items.value.splice(to, 0, it)
}
function clearAll() { if (confirm('Clear all assets from the canvas?')) { items.value = []; connectors.value = []; selectedId.value = null; selectedConnId.value = null; connectSource.value = null } }
function resetSample() { const s = sample(); items.value = s.items; connectors.value = s.connectors; selectedId.value = null; selectedConnId.value = null; connectSource.value = null }

function animateZoom(target: number) {
  const o = { z: zoom.value }
  gsap.to(o, { z: Math.max(0.2, Math.min(2.5, target)), duration: 0.3, ease: 'power2.out', overwrite: true, onUpdate: () => { zoom.value = o.z } })
}
function fitZoom() {
  const w = stageWrap.value; if (!w) return
  animateZoom(Math.min(w.clientWidth / 1600, w.clientHeight / 1000))
  w.scrollTo({ left: 0, top: 0 })
}
async function exportPng() {
  if (!stageEl.value) return
  const url = await toPng(stageEl.value, { pixelRatio: 2, backgroundColor: bgColor.value, cacheBust: true })
  const a = document.createElement('a'); a.download = 'isoform.png'; a.href = url; a.click()
}
function exportJson() {
  persistView()
  const blob = new Blob([JSON.stringify({ views: views.value, activeViewId: activeViewId.value }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a'); a.download = 'isoform-project.json'; a.href = URL.createObjectURL(blob); a.click(); URL.revokeObjectURL(a.href)
}
function onImport(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return
  f.text().then(t => {
    const parsed = JSON.parse(t)
    const proj = projectSchema.safeParse(parsed)
    if (proj.success) { views.value = proj.data.views as View[]; activeViewId.value = proj.data.views.some(v => v.id === proj.data.activeViewId) ? proj.data.activeViewId : proj.data.views[0].id; loadView(activeView.value) }
    else if (Array.isArray(parsed)) { const arr = itemArraySchema.safeParse(parsed); if (!arr.success) throw new Error('bad'); items.value = arr.data as Item[]; connectors.value = []; persistView() }
    else if (parsed && Array.isArray(parsed.items)) { const arr = itemArraySchema.safeParse(parsed.items); if (!arr.success) throw new Error('bad'); items.value = arr.data as Item[]; const conns = connectorArraySchema.safeParse(parsed.connectors || []); connectors.value = conns.success ? conns.data as Connector[] : []; persistView() }
    else throw new Error('bad')
    selectedId.value = null; selectedConnId.value = null
  }).catch(() => alert('Invalid scene JSON'))
  ;(e.target as HTMLInputElement).value = ''
}
// The grid lives on the world layer (not the stage) so it rotates WITH the
// camera during a view rotation; the stage keeps only the flat bg color.
const worldStyle = computed(() => {
  if (!showGrid.value) return {}
  const diamond = `<svg xmlns='http://www.w3.org/2000/svg' width='${GRID_W}' height='${GRID_H}'><path d='M${GRID_W / 2} 0 L${GRID_W} ${GRID_H / 2} L${GRID_W / 2} ${GRID_H} L0 ${GRID_H / 2} Z' fill='none' stroke='${gridColor.value}' stroke-opacity='0.35'/></svg>`
  return { backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(diamond)}")`, backgroundSize: `${GRID_W}px ${GRID_H}px` }
})
</script>

<template>
  <div class="flex h-screen overflow-hidden bg-background text-foreground" @click="ctx = null">
    <aside class="w-[300px] flex-none border-r bg-card flex flex-col min-h-0">
      <div class="px-3.5 pt-3.5">
        <div class="text-[11px] tracking-[0.14em] text-muted-foreground font-medium">NETWORK MAPS /</div>
        <div class="font-bold text-[15px] truncate">{{ activeView.name }}</div>
      </div>

      <div class="flex-1 overflow-auto p-3.5">
        <!-- component editor (opens when a component is selected, like Isoflow) -->
        <template v-if="selected">
          <div class="flex items-center gap-1 mb-3">
            <Button variant="ghost" size="sm" class="-ml-2" @click="selectedId = null"><ArrowLeft class="w-4 h-4 mr-1" /> Components</Button>
            <div class="flex-1" />
            <Button variant="ghost" size="icon" class="h-8 w-8 text-destructive hover:text-destructive" title="Delete component" @click="removeSelected"><Trash2 class="w-4 h-4" /></Button>
          </div>
          <div class="font-bold text-[15px] mb-1 truncate">{{ selected.label || selected.name }}</div>
          <div class="flex items-baseline gap-2 mb-4">
            <span class="text-[26px] font-extrabold leading-none">{{ connCount(selected.id) }}</span>
            <span class="text-[11px] tracking-[0.12em] text-muted-foreground">CONNECTION{{ connCount(selected.id) === 1 ? '' : 'S' }} OF THIS COMPONENT</span>
          </div>
          <div class="mb-3.5">
            <Label>{{ selected.type === 'text' ? 'Text' : 'Label' }}</Label>
            <Input v-model="selected.label" :placeholder="selected.type === 'text' ? 'Text…' : 'Label shown on the map…'" />
          </div>
          <div class="mb-3.5">
            <Label>Icon</Label>
            <div class="flex items-center gap-3 rounded-lg border bg-secondary/40 px-3 py-2">
              <div class="w-10 h-10 flex-none">
                <div v-if="selected.type === 'text'" class="w-full h-full grid place-items-center font-extrabold text-lg" :style="{ color: selected.color }">T</div>
                <IsoAsset :radius="cornerRadius" v-else :type="selected.type" :color="effColor(selected)" :src="selected.src" :name="selected.name" :bw="selected.bw" :bs="selected.bs" />
              </div>
              <div class="min-w-0">
                <div class="text-sm font-medium truncate">{{ selected.name }}</div>
                <div class="text-[11px] text-muted-foreground">{{ NETWORK_TYPES.has(selected.type) ? 'Network' : SCENE_TYPES.has(selected.type) ? 'Scene' : selected.type === 'image' ? 'Image' : 'Shape' }}</div>
              </div>
            </div>
          </div>
          <div class="mb-3.5">
            <Label>Notes</Label>
            <textarea v-model="selected.notes" rows="4" placeholder="Free-form notes about this component…" class="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y" />
          </div>
          <div class="mb-3.5">
            <Label>Fields</Label>
            <div v-for="(f, idx) in (selected.fields ||= [])" :key="idx" class="flex gap-1.5 mb-1.5">
              <Input v-model="f.k" placeholder="Field" class="flex-1" />
              <Input v-model="f.v" placeholder="Value" class="flex-1" />
              <Button variant="ghost" size="icon" class="h-9 w-8 flex-none" @click="selected.fields!.splice(idx, 1)"><X class="w-4 h-4" /></Button>
            </div>
            <Button variant="outline" size="sm" @click="selected.fields!.push({ k: '', v: '' })"><Plus class="w-3.5 h-3.5 mr-1" /> Add field</Button>
          </div>
          <div class="mb-3.5">
            <Label>Appearance — size</Label>
            <div class="grid grid-cols-3 gap-1 rounded-lg border p-1">
              <Button size="sm" :variant="selected.size === 60 ? 'default' : 'ghost'" @click="selected.size = 60; onSizeChanged(selected)">Small</Button>
              <Button size="sm" :variant="selected.size === 120 ? 'default' : 'ghost'" @click="selected.size = 120; onSizeChanged(selected)">Medium</Button>
              <Button size="sm" :variant="selected.size === 180 ? 'default' : 'ghost'" @click="selected.size = 180; onSizeChanged(selected)">Large</Button>
            </div>
          </div>
          <Separator class="my-4" />
          <Label>Adjust</Label>
          <div v-if="selected.type !== 'image'" class="mb-3.5">
            <Label>Color</Label>
            <div class="flex gap-2">
              <input v-model="selected.color" type="color" class="h-9 w-11 flex-none rounded-md border border-input bg-transparent px-1 cursor-pointer">
              <Input v-model="selected.color" class="flex-1 font-mono text-xs" />
            </div>
          </div>
          <div class="mb-3.5">
            <Label>Size — {{ selected.size }}px</Label>
            <Slider :model-value="[selected.size]" :min="GRID_TYPES.has(selected.type) ? GRID_W : 20" :max="800" :step="GRID_TYPES.has(selected.type) ? GRID_W : 1" @update:model-value="(v: any) => { if (v?.length) { selected!.size = v[0]; onSizeChanged(selected!) } }" />
          </div>
          <div class="mb-3.5">
            <Label>Opacity — {{ selected.opacity }}</Label>
            <Slider :model-value="[selected.opacity]" :min="0.1" :max="1" :step="0.05" @update:model-value="(v: any) => { if (v?.length) selected!.opacity = v[0] }" />
          </div>
          <div class="grid grid-cols-2 gap-2.5 mb-3.5">
            <div><Label>X</Label><Input v-model.number="selected.x" type="number" @change="snapItem(selected)" /></div>
            <div><Label>Y</Label><Input v-model.number="selected.y" type="number" @change="snapItem(selected)" /></div>
          </div>
          <div class="mb-3.5">
            <Label>Animation</Label>
            <Select :model-value="selected.anim" :options="ANIMS" @update:model-value="(v: string) => selected!.anim = v as Anim" />
          </div>
          <div v-if="selected.anim !== 'none'" class="mb-3.5">
            <Label>Duration — {{ selected.duration }}s</Label>
            <Slider :model-value="[selected.duration]" :min="0.4" :max="8" :step="0.2" @update:model-value="(v: any) => { if (v?.length) selected!.duration = v[0] }" />
          </div>
          <div class="flex items-center justify-between mb-3.5">
            <span class="text-sm">Flip (mirror)</span>
            <Switch :model-value="!!selected.mirrored" @update:model-value="(v: boolean) => selected!.mirrored = v" />
          </div>
          <div class="flex items-center justify-between mb-3.5">
            <span class="text-sm">Follow camera</span>
            <Switch :model-value="!!selected.followCam" @update:model-value="(v: boolean) => selected!.followCam = v" />
          </div>
          <template v-if="selected.type === 'zone'">
            <div class="mb-3.5">
              <Label>Border width — {{ selected.bw ?? 1.5 }}px</Label>
              <Slider :model-value="[selected.bw ?? 1.5]" :min="0.5" :max="6" :step="0.5" @update:model-value="(v: any) => { if (v?.length) selected!.bw = v[0] }" />
            </div>
            <div class="mb-3.5">
              <Label>Border style</Label>
              <div class="grid grid-cols-3 gap-1 rounded-lg border p-1">
                <Button size="sm" :variant="(selected.bs || 'dashed') === 'dashed' ? 'default' : 'ghost'" @click="selected.bs = 'dashed'">Dashed</Button>
                <Button size="sm" :variant="selected.bs === 'solid' ? 'default' : 'ghost'" @click="selected.bs = 'solid'">Solid</Button>
                <Button size="sm" :variant="selected.bs === 'dotted' ? 'default' : 'ghost'" @click="selected.bs = 'dotted'">Dotted</Button>
              </div>
            </div>
          </template>
          <div class="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" @click="moveLayer(1)">Bring fwd</Button>
            <Button size="sm" variant="outline" @click="moveLayer(-1)">Send back</Button>
            <Button size="sm" variant="outline" @click="duplicateSelected()">Duplicate</Button>
            <Button size="sm" variant="destructive" @click="removeSelected()">Delete</Button>
          </div>
        </template>

        <!-- map browser -->
        <template v-else>
          <div class="flex items-center justify-between mb-2">
            <Label class="!mb-0">Views — {{ views.length }}</Label>
            <Button size="sm" variant="outline" @click="createView"><Plus class="w-3.5 h-3.5 mr-1" /> Create view</Button>
          </div>
          <div class="flex flex-col gap-1.5 mb-5">
            <div v-for="v in views" :key="v.id" class="group flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors" :class="v.id === activeViewId ? 'border-primary bg-accent/50' : 'hover:border-primary/50'" @click="switchView(v.id)">
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium truncate">{{ v.name }}</div>
                <div class="text-[11px] text-muted-foreground">{{ v.id === activeViewId ? items.length : (v.items?.length || 0) }} components</div>
              </div>
              <Button v-if="views.length > 1" variant="ghost" size="icon" class="h-7 w-7 opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive" title="Delete view" @click.stop="deleteView(v.id)"><Trash2 class="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <Label>Components — {{ items.length }}</Label>
          <div class="flex flex-col gap-0.5 mb-5">
            <div v-for="item in items" :key="item.id" class="flex items-center gap-2.5 rounded-lg px-2 py-1.5 cursor-pointer transition-colors" :class="item.id === selectedId ? 'bg-accent' : 'hover:bg-accent/60'" @click="selectedId = item.id; selectedConnId = null">
              <div class="w-[34px] h-[34px] flex-none">
                <div v-if="item.type === 'text'" class="w-full h-full grid place-items-center font-extrabold" :style="{ color: item.color }">T</div>
                <IsoAsset :radius="cornerRadius" v-else :type="item.type" :color="effColor(item)" :src="item.src" :name="item.name" :bw="item.bw" :bs="item.bs" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="text-[13px] font-medium truncate leading-tight">{{ item.label || item.name }}</div>
                <div class="text-[11px] text-muted-foreground">{{ connCount(item.id) }} connection{{ connCount(item.id) === 1 ? '' : 's' }}</div>
              </div>
              <Pencil class="w-3.5 h-3.5 text-muted-foreground flex-none" />
            </div>
            <div v-if="!items.length" class="text-xs text-muted-foreground py-1">No components in this view yet — add some below.</div>
          </div>

          <Label>Add component</Label>
          <div class="grid grid-cols-3 gap-1.5 mb-2">
            <div v-for="p in PALETTE_NETWORK" :key="p.type" draggable="true" @dragstart="onPaletteDrag($event, p.type)" @click="addAsset(p.type)"
              class="rounded-lg border bg-secondary/40 p-1.5 text-center cursor-grab hover:border-primary transition-colors" :title="`Drag or click to add ${p.name}`">
              <div class="h-10"><IsoAsset :radius="cornerRadius" :type="p.type" :color="p.color" /></div>
              <div class="text-[10px] leading-tight mt-0.5 truncate">{{ p.name }}</div>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-1.5 mb-2">
            <div v-for="p in PALETTE_SCENE" :key="p.type" draggable="true" @dragstart="onPaletteDrag($event, p.type)" @click="addAsset(p.type)"
              class="rounded-lg border bg-secondary/40 p-1.5 text-center cursor-grab hover:border-primary transition-colors" :title="`Drag or click to add ${p.name}`">
              <div class="h-10"><IsoAsset :radius="cornerRadius" :type="p.type" :color="p.color" /></div>
              <div class="text-[10px] leading-tight mt-0.5 truncate">{{ p.name }}</div>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-1.5 mb-5">
            <div v-for="p in PALETTE_SHAPES" :key="p.type" draggable="true" @dragstart="onPaletteDrag($event, p.type)" @click="addAsset(p.type)"
              class="rounded-lg border bg-secondary/40 p-1.5 text-center cursor-grab hover:border-primary transition-colors" :title="`Drag or click to add ${p.name}`">
              <div v-if="p.type === 'text'" class="h-10 grid place-items-center font-extrabold" :style="{ color: p.color }">T</div>
              <div v-else class="h-10"><IsoAsset :radius="cornerRadius" :type="p.type" :color="p.color" /></div>
              <div class="text-[10px] leading-tight mt-0.5 truncate">{{ p.name }}</div>
            </div>
          </div>

          <Label>Your images</Label>
          <Button variant="outline" class="w-full mb-1.5" @click="fileInput?.click()">＋ Upload image asset</Button>
          <input ref="fileInput" type="file" accept="image/*" multiple hidden @change="readImageFiles(($event.target as HTMLInputElement).files!); ($event.target as HTMLInputElement).value = ''">
          <p class="text-xs text-muted-foreground leading-relaxed mt-0 mb-5">Or drop image files straight onto the canvas.</p>

          <Label>Scene</Label>
          <div class="grid grid-cols-4 gap-1.5 mb-3">
            <Button v-for="p in THEME_PRESETS" :key="p.name" size="sm" class="px-1 text-[11px]" :variant="bgColor === p.bg && mono === p.mono ? 'default' : 'outline'" @click="applyTheme(p)">{{ p.name }}</Button>
          </div>
          <Button size="sm" variant="outline" class="w-full mb-3.5" @click="applyMonotone">Apply monotone colors to items</Button>
          <div class="mb-3.5">
            <Label>Corner radius — {{ cornerRadius }}px</Label>
            <Slider :model-value="[cornerRadius]" :min="0" :max="20" :step="1" @update:model-value="(v: any) => { if (v?.length) cornerRadius = v[0] }" />
          </div>
          <div class="grid grid-cols-2 gap-2.5 mb-3">
            <div><Label>Background</Label><div class="flex gap-1.5"><input v-model="bgColor" type="color" class="h-9 w-10 flex-none rounded-md border border-input bg-transparent px-0.5 cursor-pointer"><Input v-model="bgColor" class="flex-1 font-mono text-[11px] px-2 min-w-0" /></div></div>
            <div><Label>Grid</Label><div class="flex gap-1.5"><input v-model="gridColor" type="color" class="h-9 w-10 flex-none rounded-md border border-input bg-transparent px-0.5 cursor-pointer"><Input v-model="gridColor" class="flex-1 font-mono text-[11px] px-2 min-w-0" /></div></div>
          </div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm">Blueprint ink</span>
            <Switch :model-value="mono" @update:model-value="(v: boolean) => mono = v" />
          </div>
          <div v-if="mono" class="mb-3"><Label>Ink color (all assets)</Label><div class="flex gap-2"><input v-model="inkColor" type="color" class="h-9 w-11 flex-none rounded-md border border-input bg-transparent px-1 cursor-pointer"><Input v-model="inkColor" class="flex-1 font-mono text-xs" /></div></div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm">Scene floor</span>
            <Switch :model-value="sceneFloor" @update:model-value="(v: boolean) => sceneFloor = v" />
          </div>
          <div v-if="sceneFloor" class="mb-3"><Label>Floor color</Label><div class="flex gap-2"><input v-model="floorColor" type="color" class="h-9 w-11 flex-none rounded-md border border-input bg-transparent px-1 cursor-pointer"><Input v-model="floorColor" class="flex-1 font-mono text-xs" /></div></div>

          <Separator class="my-4" />
          <Label>Project</Label>
          <div class="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" @click="resetSample">Sample</Button>
            <Button size="sm" variant="outline" @click="importInput?.click()">Import JSON</Button>
            <Button size="sm" variant="outline" @click="exportJson">Export JSON</Button>
            <Button size="sm" variant="ghost" class="text-destructive hover:text-destructive" @click="clearAll">Clear view</Button>
          </div>
          <input ref="importInput" type="file" accept="application/json" hidden @change="onImport">
          <p class="text-xs text-muted-foreground leading-relaxed mt-4 mb-0">Use <b class="text-foreground">Connect</b> mode to draw cables, <b class="text-foreground">right-click</b> any item or cable for quick adjust, <b class="text-foreground">right-drag</b> the empty canvas to pan. <b class="text-foreground">Del</b> removes, <b class="text-foreground">Ctrl+D</b> duplicates.</p>
        </template>
      </div>
    </aside>

    <main ref="stageWrap" class="flex-1 overflow-auto relative bg-[#2e3036] min-w-0" :class="panning ? 'cursor-grabbing select-none' : ''" @click.self="clearSelection()" @pointerdown="onStagePointerDown" @pointermove="onStagePointerMove" @pointerup="onStagePointerUp" @contextmenu="onStageCtx">
      <!-- floating toolbar, like Isoflow -->
      <div class="sticky top-3 z-40 flex justify-center pointer-events-none">
        <div class="pointer-events-auto flex items-center gap-1 rounded-full border bg-popover/95 backdrop-blur px-2 py-1.5 shadow-2xl">
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" :class="mode === 'move' ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : ''" title="Select / move" @click="mode = 'move'"><MousePointer2 class="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" :class="mode === 'connect' ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : ''" title="Connect mode — click two nodes to draw a cable" @click="mode = mode === 'connect' ? 'move' : 'connect'; connectSource = null"><Link2 class="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" title="Add text box" @click="addAsset('text')"><Type class="w-4 h-4" /></Button>
          <div class="w-px h-5 bg-border mx-1" />
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" :class="showGrid ? 'bg-accent' : ''" title="Toggle grid" @click="showGrid = !showGrid"><LayoutGrid class="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" :title="playing ? 'Pause animations' : 'Play animations'" @click="playing = !playing"><Pause v-if="playing" class="w-4 h-4" /><Play v-else class="w-4 h-4" /></Button>
          <div class="w-px h-5 bg-border mx-1" />
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" title="Rotate view counter-clockwise" @click="rotateCamera(-1)"><RotateCcw class="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" title="Rotate view clockwise" @click="rotateCamera(1)"><RotateCw class="w-4 h-4" /></Button>
          <div class="w-px h-5 bg-border mx-1" />
          <Button variant="ghost" size="icon" class="h-8 w-8 rounded-full" title="Export PNG" @click="exportPng"><ImageDown class="w-4 h-4" /></Button>
        </div>
      </div>
      <div v-if="mode === 'connect'" class="sticky top-[60px] z-40 flex justify-center pointer-events-none">
        <div class="rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold text-white shadow-xl" style="background:var(--brand)">Connect mode — {{ connectSource ? 'now click the second node (same node again cancels)' : 'click the first node' }} · Esc to cancel</div>
      </div>

      <div v-if="dropActive" class="fixed z-30 grid place-items-center rounded-2xl border-2 border-dashed pointer-events-none font-bold" style="inset:16px 16px 16px 316px;border-color:var(--brand);background:rgba(108,124,255,.08)">Drop to add asset</div>

      <div ref="stageEl" :class="{ paused: !playing }" @click.self="clearSelection()" @dragover.prevent="dropActive = true" @dragleave="dropActive = false" @drop.prevent="onDrop"
        :style="{ backgroundColor: bgColor, width: '1600px', height: '1000px', position: 'relative', transform: `scale(${zoom})`, transformOrigin: 'top left' }">
        <div v-if="!items.length" style="position:absolute;inset:0;display:grid;place-items:center;color:var(--muted2);text-align:center;pointer-events:none">
          <div><div style="font-size:20px;color:var(--text);font-weight:700;margin-bottom:6px">Empty view</div>Add components from the left panel, or drop an image file here.</div>
        </div>
        <div ref="worldEl" :style="{ position: 'absolute', inset: '0' }" @click.self="clearSelection()">
        <div ref="gridEl" :style="{ position: 'absolute', inset: '0', pointerEvents: 'none', ...worldStyle }" />
        <svg v-if="sceneFloor" class="orbit-ground" width="1600" height="1000" style="position:absolute;inset:0;pointer-events:none">
          <polygon points="800,290 1280,530 800,770 320,530" :fill="hexA(floorColor, .55)" :stroke="hexA(gridColor, .5)" stroke-width="2" />
          <polygon points="320,530 800,770 1280,530 1280,548 800,788 320,548" :fill="hexA(floorColor, .85)" />
        </svg>
        <svg width="1600" height="1000" style="position:absolute;inset:0;z-index:1" :style="{ pointerEvents: 'none' }">
          <g v-for="c in connectors" :key="c.id">
            <path :d="connPath(c)" :data-conn-id="c.id" fill="none" stroke="transparent" stroke-width="14" style="pointer-events:stroke;cursor:pointer" @click.stop="selectedConnId = c.id; selectedId = null; ctx = null" />
            <path :d="connPath(c)" fill="none" :stroke="c.id === selectedConnId ? '#ffb020' : c.color" :stroke-width="c.id === selectedConnId ? c.width + 1.5 : c.width" :stroke-dasharray="c.dashed ? '8 6' : 'none'" stroke-linejoin="round" stroke-linecap="round" style="pointer-events:none" />
            <path v-if="c.flow !== false" :d="connPath(c)" fill="none" stroke="#ffffff" :stroke-width="Math.max(2, c.width)" stroke-linecap="round" stroke-dasharray="0.1 11.9" class="flow-line" opacity="0.9" style="pointer-events:none" />
            <template v-if="connEnds(c)">
              <circle :cx="connEnds(c)!.p.x" :cy="connEnds(c)!.p.y" r="4" :fill="c.id === selectedConnId ? '#ffb020' : c.color" style="pointer-events:none" />
              <circle :cx="connEnds(c)!.q.x" :cy="connEnds(c)!.q.y" r="4" :fill="c.id === selectedConnId ? '#ffb020' : c.color" style="pointer-events:none" />
            </template>
          </g>
        </svg>
        <template v-for="c in connectors" :key="'lbl-' + c.id">
          <div v-if="c.label && connBend(c)" :style="{ position: 'absolute', left: connBend(c)!.x + 'px', top: connBend(c)!.y + 'px', transform: 'translate(-50%,-50%)', background: '#fff', color: '#1c2333', border: '1px solid #d7dde8', borderRadius: '999px', padding: '1px 8px', fontSize: '10.5px', fontWeight: 600, whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 3, boxShadow: '0 1px 4px rgba(20,26,43,.18)' }">{{ c.label }}</div>
        </template>
        <div v-for="item in items" :key="item.id" data-item :data-item-id="item.id" :class="(item.type === 'floor' || item.type === 'zone') ? 'orbit-ground-item' : ''"
          :style="{ position: 'absolute', left: item.x + 'px', top: item.y + 'px', width: item.size + 'px', height: item.size + 'px', opacity: item.opacity, zIndex: (item.type === 'floor' || item.type === 'zone') ? 0 : 2, cursor: mode === 'connect' ? 'crosshair' : 'grab', outline: (item.type === 'image' || item.type === 'text') ? (item.id === connectSource ? '3px solid var(--accent2)' : item.id === selectedId ? '2px dashed var(--brand)' : 'none') : 'none', outlineOffset: '4px', borderRadius: cornerRadius + 'px', touchAction: 'none' }"
          @pointerdown="onItemDown($event, item)" @pointermove="onItemMove($event, item)" @pointerup="onItemUp">
          <div :class="item.anim !== 'none' ? 'anim-' + item.anim : ''" :style="{ width: '100%', height: '100%', borderRadius: cornerRadius + 'px', overflow: item.type === 'image' ? 'hidden' : 'visible', transform: `scaleX(${item.mirrored ? -1 : 1})`, ['--dur' as any]: item.duration + 's', pointerEvents: 'none', filter: mono && item.type === 'image' ? 'grayscale(1) brightness(1.25)' : 'none' }">
            <div v-if="item.type === 'text'" :style="{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', fontWeight: 700, lineHeight: 1.25, color: effColor(item), fontSize: Math.max(12, item.size / 7) + 'px', padding: '8px' }">{{ item.label || 'Text' }}</div>
            <IsoAsset :radius="cornerRadius" v-else :type="item.type" :color="effColor(item)" :src="item.src" :name="item.name" :bw="item.bw" :bs="item.bs" />
          </div>
          <svg v-if="(item.id === selectedId || item.id === connectSource) && item.type !== 'image' && item.type !== 'text'" viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible">
            <polygon points="50,48.5 103,75 50,101.5 -3,75" fill="none" :stroke="item.id === connectSource ? 'var(--accent2)' : 'var(--brand)'" :stroke-width="item.id === connectSource ? 2.5 : 2" :stroke-dasharray="item.id === connectSource ? 'none' : '6 4'" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
          </svg>
          <div v-if="item.type === 'zone' && item.label" :style="{ position: 'absolute', left: '27%', top: '56%', transform: 'translate(-50%,-50%) rotate(-26.57deg)', background: '#191922', color: '#fff', fontSize: '11px', fontWeight: 600, padding: '2px 9px', borderRadius: '3px', whiteSpace: 'nowrap', pointerEvents: 'none', maxWidth: '90%', overflow: 'hidden', textOverflow: 'ellipsis' }">{{ item.label }}</div>
          <div v-if="item.label && item.type !== 'text' && item.type !== 'zone' && item.id !== selectedId" :style="{ position: 'absolute', left: '50%', bottom: 'calc(100% + 7px)', transform: 'translateX(-50%)', background: '#fff', color: '#1c2333', border: '1px solid #d7dde8', borderRadius: '999px', padding: '2px 9px', fontSize: '11.5px', fontWeight: 600, whiteSpace: 'nowrap', pointerEvents: 'none', boxShadow: '0 1px 4px rgba(20,26,43,.18)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis' }">{{ item.label }}</div>
          <template v-if="item.id === selectedId && mode === 'move'">
            <template v-if="item.type !== 'image' && item.type !== 'text'">
              <div title="Drag to resize" :style="{ position: 'absolute', left: '100%', top: '75%', width: '14px', height: '14px', transform: 'translate(-50%,-50%) rotate(45deg)', background: 'var(--panel)', border: '2px solid var(--brand)', cursor: 'nwse-resize', touchAction: 'none', zIndex: 5 }"
                @pointerdown.stop="onHandleDown($event, item)" @pointermove.stop="onHandleMove($event, item)" @pointerup.stop="onHandleUp" />
              <div title="Drag to resize" :style="{ position: 'absolute', left: '50%', top: '100%', width: '14px', height: '14px', transform: 'translate(-50%,-50%) rotate(45deg)', background: 'var(--panel)', border: '2px solid var(--brand)', cursor: 'nwse-resize', touchAction: 'none', zIndex: 5 }"
                @pointerdown.stop="onHandleDown($event, item)" @pointermove.stop="onHandleMove($event, item)" @pointerup.stop="onHandleUp" />
            </template>
            <div v-else title="Drag to resize" :style="{ position: 'absolute', right: '-9px', bottom: '-9px', width: '16px', height: '16px', borderRadius: '4px', background: 'var(--panel)', border: '2px solid var(--brand)', cursor: 'nwse-resize', touchAction: 'none', zIndex: 5 }"
              @pointerdown.stop="onHandleDown($event, item)" @pointermove.stop="onHandleMove($event, item)" @pointerup.stop="onHandleUp" />
          </template>
        </div>
        </div>
      </div>

      <!-- floating zoom pill, like Isoflow -->
      <div class="fixed bottom-4 z-40 flex items-center gap-1 rounded-full border bg-popover/95 backdrop-blur px-2 py-1.5 shadow-2xl" style="left:316px">
        <Button variant="ghost" size="icon" class="h-7 w-7 rounded-full" title="Zoom out" @click="animateZoom(zoom - .15)"><Minus class="w-4 h-4" /></Button>
        <span class="w-12 text-center text-[13px] font-medium">{{ Math.round(zoom * 100) }}%</span>
        <Button variant="ghost" size="icon" class="h-7 w-7 rounded-full" title="Zoom in" @click="animateZoom(zoom + .15)"><Plus class="w-4 h-4" /></Button>
        <Button variant="ghost" size="icon" class="h-7 w-7 rounded-full" title="Fit to screen" @click="fitZoom"><Maximize class="w-4 h-4" /></Button>
      </div>
    </main>

    <!-- right-click adjust menu -->
    <div v-if="ctx && (ctxItem || ctxConn)" class="fixed z-50 w-[268px] rounded-xl border bg-popover text-popover-foreground shadow-2xl p-3.5" :style="ctxStyle" @click.stop @contextmenu.prevent>
      <template v-if="ctxItem">
        <div class="flex items-baseline justify-between mb-3">
          <div class="font-bold truncate">{{ ctxItem.label || ctxItem.name }}</div>
          <div class="text-[11px] text-muted-foreground ml-2 flex-none">{{ ctxItem.type }}</div>
        </div>
        <div class="mb-3">
          <Label>{{ ctxItem.type === 'text' ? 'Text' : 'Label' }}</Label>
          <Input v-model="ctxItem.label" :placeholder="ctxItem.type === 'text' ? 'Text…' : 'Label shown on the map…'" />
        </div>
        <div v-if="ctxItem.type !== 'image'" class="mb-3">
          <Label>Color</Label>
          <div class="flex gap-2">
            <input v-model="ctxItem.color" type="color" class="h-9 w-11 flex-none rounded-md border border-input bg-transparent px-1 cursor-pointer">
            <Input v-model="ctxItem.color" class="flex-1 font-mono text-xs" />
          </div>
        </div>
        <div class="mb-3">
          <Label>Size — {{ ctxItem.size }}px</Label>
          <Slider :model-value="[ctxItem.size]" :min="GRID_TYPES.has(ctxItem.type) ? GRID_W : 20" :max="800" :step="GRID_TYPES.has(ctxItem.type) ? GRID_W : 1" @update:model-value="(v: any) => { if (v?.length) { ctxItem!.size = v[0]; onSizeChanged(ctxItem!) } }" />
        </div>
        <div class="mb-3">
          <Label>Opacity — {{ ctxItem.opacity }}</Label>
          <Slider :model-value="[ctxItem.opacity]" :min="0.1" :max="1" :step="0.05" @update:model-value="(v: any) => { if (v?.length) ctxItem!.opacity = v[0] }" />
        </div>
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm">Flip (mirror)</span>
          <Switch :model-value="!!ctxItem.mirrored" @update:model-value="(v: boolean) => ctxItem!.mirrored = v" />
        </div>
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm">Follow camera</span>
          <Switch :model-value="!!ctxItem.followCam" @update:model-value="(v: boolean) => ctxItem!.followCam = v" />
        </div>
        <template v-if="ctxItem.type === 'zone'">
          <div class="mb-3">
            <Label>Border width — {{ ctxItem.bw ?? 1.5 }}px</Label>
            <Slider :model-value="[ctxItem.bw ?? 1.5]" :min="0.5" :max="6" :step="0.5" @update:model-value="(v: any) => { if (v?.length) ctxItem!.bw = v[0] }" />
          </div>
          <div class="mb-3">
            <Label>Border style</Label>
            <div class="grid grid-cols-3 gap-1 rounded-lg border p-1">
              <Button size="sm" :variant="(ctxItem.bs || 'dashed') === 'dashed' ? 'default' : 'ghost'" @click="ctxItem.bs = 'dashed'">Dashed</Button>
              <Button size="sm" :variant="ctxItem.bs === 'solid' ? 'default' : 'ghost'" @click="ctxItem.bs = 'solid'">Solid</Button>
              <Button size="sm" :variant="ctxItem.bs === 'dotted' ? 'default' : 'ghost'" @click="ctxItem.bs = 'dotted'">Dotted</Button>
            </div>
          </div>
        </template>
        <Separator class="my-3" />
        <div class="grid grid-cols-2 gap-2">
          <Button size="sm" variant="outline" @click="selectedId = ctxItem.id; moveLayer(1)">Bring fwd</Button>
          <Button size="sm" variant="outline" @click="selectedId = ctxItem.id; moveLayer(-1)">Send back</Button>
          <Button size="sm" variant="outline" @click="selectedId = ctxItem.id; duplicateSelected()">Duplicate</Button>
          <Button size="sm" variant="destructive" @click="selectedId = ctxItem.id; removeSelected()">Delete</Button>
        </div>
      </template>
      <template v-else-if="ctxConn">
        <div class="flex items-baseline justify-between mb-3">
          <div class="font-bold truncate">Connector</div>
          <div class="text-[11px] text-muted-foreground ml-2 flex-none">{{ items.find(i => i.id === ctxConn!.from)?.name || '?' }} → {{ items.find(i => i.id === ctxConn!.to)?.name || '?' }}</div>
        </div>
        <div class="mb-3">
          <Label>Label on cable</Label>
          <Input v-model="ctxConn.label" placeholder="e.g. PoE — mast @ 36 m" />
        </div>
        <div class="mb-3">
          <Label>Color</Label>
          <div class="flex gap-2">
            <input v-model="ctxConn.color" type="color" class="h-9 w-11 flex-none rounded-md border border-input bg-transparent px-1 cursor-pointer">
            <Input v-model="ctxConn.color" class="flex-1 font-mono text-xs" />
          </div>
        </div>
        <div class="mb-3">
          <Label>Width — {{ ctxConn.width }}px</Label>
          <Slider :model-value="[ctxConn.width]" :min="1" :max="7" :step="0.5" @update:model-value="(v: any) => { if (v?.length) ctxConn!.width = v[0] }" />
        </div>
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm">Dashed</span>
          <Switch :model-value="ctxConn.dashed" @update:model-value="(v: boolean) => ctxConn!.dashed = v" />
        </div>
        <div class="mb-3">
          <Label>Path style</Label>
          <div class="grid grid-cols-2 gap-1 rounded-lg border p-1">
            <Button size="sm" :variant="(ctxConn.style || 'elbow') === 'elbow' ? 'default' : 'ghost'" @click="ctxConn.style = 'elbow'">Grid elbow</Button>
            <Button size="sm" :variant="ctxConn.style === 'curve' ? 'default' : 'ghost'" @click="ctxConn.style = 'curve'">Curve</Button>
            <Button size="sm" :variant="ctxConn.style === 'auto' ? 'default' : 'ghost'" @click="ctxConn.style = 'auto'">Auto A*</Button>
          </div>
        </div>
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm">Flow animation</span>
          <Switch :model-value="ctxConn.flow !== false" @update:model-value="(v: boolean) => ctxConn!.flow = v" />
        </div>
        <Button size="sm" variant="destructive" class="w-full" @click="selectedConnId = ctxConn.id; removeSelectedConn()">Delete connector</Button>
      </template>
    </div>
  </div>
</template>
