<script setup lang="ts">
import { toPng } from 'html-to-image'

type Anim = 'none' | 'spin' | 'pulse' | 'slide'
interface Item { id: string, type: string, name: string, x: number, y: number, size: number, rotation: number, opacity: number, color: string, anim: Anim, duration: number, src?: string, mirrored?: boolean }

const PALETTE = [
  { type: 'floor', name: 'Floor', color: '#8c9bff' },
  { type: 'cube', name: 'Cube', color: '#6c7cff' },
  { type: 'tower', name: 'Tower', color: '#22c7a9' },
  { type: 'slab', name: 'Slab', color: '#ffb020' },
  { type: 'pyramid', name: 'Pyramid', color: '#ff6b81' },
  { type: 'cylinder', name: 'Cylinder', color: '#9b6bff' },
  { type: 'cone', name: 'Cone', color: '#ff8a3d' },
  { type: 'sphere', name: 'Sphere', color: '#37b6ff' },
  { type: 'stairs', name: 'Stairs', color: '#7ac74f' }
]
const ANIMS: Anim[] = ['none', 'spin', 'pulse', 'slide']
const uid = () => Math.random().toString(36).slice(2, 10)

function sample(): Item[] {
  return [
    { id: uid(), type: 'floor', name: 'Floor', x: 600, y: 300, size: 360, rotation: 0, opacity: 1, color: '#8c9bff', anim: 'none', duration: 2.4 },
    { id: uid(), type: 'slab', name: 'Slab', x: 660, y: 390, size: 240, rotation: 0, opacity: 1, color: '#ffb020', anim: 'none', duration: 2.4 },
    { id: uid(), type: 'cube', name: 'Cube', x: 720, y: 300, size: 120, rotation: 0, opacity: 1, color: '#6c7cff', anim: 'none', duration: 2.6 },
    { id: uid(), type: 'tower', name: 'Tower', x: 840, y: 360, size: 120, rotation: 0, opacity: 1, color: '#22c7a9', anim: 'none', duration: 2.4 },
    { id: uid(), type: 'pyramid', name: 'Pyramid', x: 600, y: 420, size: 120, rotation: 0, opacity: 1, color: '#ff6b81', anim: 'none', duration: 3 },
    { id: uid(), type: 'sphere', name: 'Sphere', x: 780, y: 450, size: 90, rotation: 0, opacity: 1, color: '#37b6ff', anim: 'none', duration: 1.8 }
  ]
}

const items = ref<Item[]>(sample())
const selectedId = ref<string | null>(null)
const selected = computed(() => items.value.find(i => i.id === selectedId.value) || null)
const playing = ref(true)
const showGrid = ref(true)
const zoom = ref(1)
// TheoTown-style camera: fixed isometric angle, view rotates in 4 x 90-degree steps.
// Rotating the view rotates every asset's position on the iso grid around the scene
// centre — screen-space iso rotation (dx,dy) -> (2dy,-dx/2) — and mirrors each asset
// so its other faces show. Layer order is re-sorted by depth after a rotation.
const camDir = ref(0)
const CAM_DIRS = ['South', 'East', 'North', 'West']
function rotateCamera(step: 1 | -1) {
  camDir.value = (camDir.value + step + 4) % 4
  const cx = 800, cy = 500
  for (const item of items.value) {
    const px = item.x + item.size / 2, py = item.y + item.size / 2
    const dx = px - cx, dy = py - cy
    const nx = step === 1 ? cx + 2 * dy : cx - 2 * dy
    const ny = step === 1 ? cy - dx / 2 : cy + dx / 2
    item.x = Math.round(nx - item.size / 2); item.y = Math.round(ny - item.size / 2)
    item.mirrored = !item.mirrored
  }
  items.value.sort((a, b) => (a.y + a.size / 2) - (b.y + b.size / 2))
}
const bgColor = ref('#12151d')
const gridColor = ref('#8c9bff')
const sceneFloor = ref(false)
const floorColor = ref('#263069')
const mono = ref(false)
const inkColor = ref('#eaf6ff')
const THEME_PRESETS = [
  { name: 'Dark', bg: '#12151d', grid: '#8c9bff', mono: false, ink: '#eaf6ff' },
  { name: 'Blueprint', bg: '#0a3a8a', grid: '#ffffff', mono: true, ink: '#eaf6ff' },
  { name: 'Light', bg: '#eef1f6', grid: '#5b6b8c', mono: false, ink: '#123a7a' }
]
function applyTheme(p: typeof THEME_PRESETS[number]) { bgColor.value = p.bg; gridColor.value = p.grid; mono.value = p.mono; inkColor.value = p.ink }
function effColor(item: Item) { return mono.value ? inkColor.value : item.color }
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
    const raw = localStorage.getItem('isoform-scene-v1')
    if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed) && parsed.length) items.value = parsed.map((i: any) => ({ ...i, anim: ['bounce', 'float', 'sway'].includes(i.anim) ? 'none' : i.anim })) }
  } catch {}
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(items, v => { try { localStorage.setItem('isoform-scene-v1', JSON.stringify(v)) } catch {} }, { deep: true })

function onKey(e: KeyboardEvent) {
  if ((e.key === 'Delete' || e.key === 'Backspace') && selected.value && !/INPUT|SELECT|TEXTAREA/.test((e.target as HTMLElement)?.tagName || '')) removeSelected()
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selected.value) { e.preventDefault(); duplicateSelected() }
}

// Grid diamonds are 60x30 (2:1) — a 120px asset spans exactly 2x2 of them.
// Movement and sizing are per-pixel: no snapping, positions/sizes are plain integers.
const GRID_W = 60, GRID_H = 30
function addAsset(type: string, x = 720, y = 420, src?: string, name?: string) {
  const def = PALETTE.find(p => p.type === type)
  const item: Item = { id: uid(), type, name: name || def?.name || 'Image', x: Math.round(x), y: Math.round(y), size: type === 'image' ? 160 : 120, rotation: 0, opacity: 1, color: def?.color || '#6c7cff', anim: 'none', duration: 2.4, src }
  if (type === 'floor') items.value.unshift(item); else items.value.push(item)
  selectedId.value = item.id; return item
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
  selectedId.value = item.id
  drag = { id: item.id, startClientX: e.clientX, startClientY: e.clientY, startX: item.x, startY: item.y }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onItemMove(e: PointerEvent, item: Item) {
  if (!drag || drag.id !== item.id) return
  item.x = Math.round(drag.startX + (e.clientX - drag.startClientX) / zoom.value)
  item.y = Math.round(drag.startY + (e.clientY - drag.startClientY) / zoom.value)
}
function onItemUp() { drag = null }

// direct manipulation with the cursor: corner handle resizes, top handle rotates
let manip: { mode: 'resize' | 'rotate', id: string, left: number, top: number, cx: number, cy: number } | null = null
function onHandleDown(e: PointerEvent, item: Item, mode: 'resize' | 'rotate') {
  e.stopPropagation(); selectedId.value = item.id
  const rect = (e.currentTarget as HTMLElement).closest('[data-item]')!.getBoundingClientRect()
  manip = { mode, id: item.id, left: rect.left, top: rect.top, cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 }
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
}
function onHandleMove(e: PointerEvent, item: Item) {
  if (!manip || manip.id !== item.id) return
  if (manip.mode === 'resize') item.size = Math.max(20, Math.min(800, Math.round((e.clientX - manip.left) / zoom.value)))
  else item.rotation = Math.round(Math.atan2(e.clientY - manip.cy, e.clientX - manip.cx) * 180 / Math.PI + 90)
}
function onHandleUp() { manip = null }

function removeSelected() { if (!selected.value) return; items.value = items.value.filter(i => i.id !== selectedId.value); selectedId.value = null }
function duplicateSelected() { if (!selected.value) return; const c = { ...selected.value, id: uid(), x: selected.value.x + 60, y: selected.value.y + 30 }; items.value.push(c); selectedId.value = c.id }
function moveLayer(dir: 1 | -1) {
  const idx = items.value.findIndex(i => i.id === selectedId.value); const to = idx + dir
  if (idx < 0 || to < 0 || to >= items.value.length) return
  const [it] = items.value.splice(idx, 1); items.value.splice(to, 0, it)
}
function clearAll() { if (confirm('Clear all assets from the canvas?')) { items.value = []; selectedId.value = null } }
function resetSample() { items.value = sample(); selectedId.value = null }

async function exportPng() {
  if (!stageEl.value) return
  const url = await toPng(stageEl.value, { pixelRatio: 2, backgroundColor: bgColor.value, cacheBust: true })
  const a = document.createElement('a'); a.download = 'isoform.png'; a.href = url; a.click()
}
function exportJson() {
  const blob = new Blob([JSON.stringify(items.value, null, 2)], { type: 'application/json' })
  const a = document.createElement('a'); a.download = 'isoform-scene.json'; a.href = URL.createObjectURL(blob); a.click(); URL.revokeObjectURL(a.href)
}
function onImport(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return
  f.text().then(t => { const parsed = JSON.parse(t); if (Array.isArray(parsed)) { items.value = parsed; selectedId.value = null } }).catch(() => alert('Invalid scene JSON'))
  ;(e.target as HTMLInputElement).value = ''
}
const gridStyle = computed(() => {
  if (!showGrid.value) return { backgroundColor: bgColor.value }
  const diamond = `<svg xmlns='http://www.w3.org/2000/svg' width='${GRID_W}' height='${GRID_H}'><path d='M${GRID_W / 2} 0 L${GRID_W} ${GRID_H / 2} L${GRID_W / 2} ${GRID_H} L0 ${GRID_H / 2} Z' fill='none' stroke='${gridColor.value}' stroke-opacity='0.35'/></svg>`
  return { backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(diamond)}")`, backgroundSize: `${GRID_W}px ${GRID_H}px`, backgroundColor: bgColor.value }
})
</script>

<template>
  <div style="display:flex;flex-direction:column;height:100vh;overflow:hidden">
    <header style="height:57px;flex:none;display:flex;align-items:center;gap:10px;padding:0 14px;background:var(--panel);border-bottom:1px solid var(--line)">
      <div style="display:flex;align-items:center;gap:10px;margin-right:8px">
        <div style="width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,var(--accent),var(--accent2));display:grid;place-items:center;font-weight:900">⬢</div>
        <div><div style="font-weight:800;line-height:1">Isoform</div><div style="font-size:11px;color:var(--muted)">Isometric design &amp; animation</div></div>
      </div>
      <button :class="{ active: playing }" @click="playing = !playing">{{ playing ? '⏸ Pause anim' : '▶ Play anim' }}</button>
      <button :class="{ active: showGrid }" @click="showGrid = !showGrid">Grid</button>
      <div style="display:flex;align-items:center;gap:6px"><button @click="zoom = Math.max(.4, +(zoom - .1).toFixed(2))">−</button><span style="width:48px;text-align:center;font-size:13px">{{ Math.round(zoom * 100) }}%</span><button @click="zoom = Math.min(2, +(zoom + .1).toFixed(2))">+</button></div>
      <div style="flex:1" />
      <button @click="resetSample">Sample</button>
      <button @click="importInput?.click()">Import JSON</button>
      <button @click="exportJson">Export JSON</button>
      <button style="background:var(--accent);border-color:var(--accent);color:#fff" @click="exportPng">Export PNG</button>
      <button class="danger" @click="clearAll">Clear</button>
      <input ref="importInput" type="file" accept="application/json" hidden @change="onImport">
    </header>

    <div style="display:flex;flex:1;min-height:0">
      <aside style="width:222px;flex:none;background:var(--panel);border-right:1px solid var(--line);padding:14px;overflow:auto">
        <label>Assets — drag to canvas</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
          <div v-for="p in PALETTE" :key="p.type" draggable="true" @dragstart="onPaletteDrag($event, p.type)" @click="addAsset(p.type)"
            style="background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:8px;cursor:grab;text-align:center" :title="`Drag or click to add ${p.name}`">
            <div style="height:64px"><IsoAsset :type="p.type" :color="p.color" /></div>
            <div style="font-size:12px;margin-top:4px">{{ p.name }}</div>
          </div>
        </div>
        <div style="margin-top:18px">
          <label>Your images</label>
          <button style="width:100%" @click="fileInput?.click()">＋ Upload image asset</button>
          <input ref="fileInput" type="file" accept="image/*" multiple hidden @change="readImageFiles(($event.target as HTMLInputElement).files!); ($event.target as HTMLInputElement).value = ''">
          <p style="font-size:12px;color:var(--muted);line-height:1.5">Or drop image files straight onto the canvas. They become draggable assets.</p>
        </div>
        <div style="margin-top:18px">
          <label>How it works</label>
          <p style="font-size:12px;color:var(--muted);line-height:1.6;margin:0">Drag assets onto the grid, drag them around to compose, select one to recolor / resize / animate it on the right. <b style="color:var(--text)">Del</b> removes, <b style="color:var(--text)">Ctrl+D</b> duplicates.</p>
        </div>
      </aside>

      <main ref="stageWrap" style="flex:1;overflow:auto;position:relative;background:#0b0d12" @click.self="selectedId = null">
        <div v-if="dropActive" style="position:fixed;inset:70px 290px 20px 240px;border:2px dashed var(--accent);border-radius:16px;display:grid;place-items:center;z-index:30;pointer-events:none;background:rgba(108,124,255,.08);font-weight:700">Drop to add asset</div>
        <div ref="stageEl" :class="{ paused: !playing }" @dragover.prevent="dropActive = true" @dragleave="dropActive = false" @drop.prevent="onDrop"
          :style="{ ...gridStyle, width: '1600px', height: '1000px', position: 'relative', transform: `scale(${zoom})`, transformOrigin: 'top left' }">
          <div v-if="!items.length" style="position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);text-align:center;pointer-events:none">
            <div><div style="font-size:20px;color:var(--text);font-weight:700;margin-bottom:6px">Empty canvas</div>Drag an asset from the left, or drop an image file here.</div>
          </div>
          <div :style="{ position: 'absolute', inset: '0' }">
          <svg v-if="sceneFloor" width="1600" height="1000" style="position:absolute;inset:0;pointer-events:none">
            <polygon points="800,290 1280,530 800,770 320,530" :fill="hexA(floorColor, .55)" :stroke="hexA(gridColor, .5)" stroke-width="2" />
            <polygon points="320,530 800,770 1280,530 1280,548 800,788 320,548" :fill="hexA(floorColor, .85)" />
          </svg>
          <div v-for="item in items" :key="item.id" data-item
            :style="{ position: 'absolute', left: item.x + 'px', top: item.y + 'px', width: item.size + 'px', height: item.size + 'px', opacity: item.opacity, cursor: 'grab', outline: item.id === selectedId ? '2px dashed var(--accent)' : 'none', outlineOffset: '4px', borderRadius: '6px', touchAction: 'none' }"
            @pointerdown="onItemDown($event, item)" @pointermove="onItemMove($event, item)" @pointerup="onItemUp">
            <div :class="item.anim !== 'none' ? 'anim-' + item.anim : ''" :style="{ width: '100%', height: '100%', transform: `scaleX(${item.mirrored ? -1 : 1}) rotate(${item.rotation}deg)`, ['--dur' as any]: item.duration + 's', pointerEvents: 'none', filter: mono && item.type === 'image' ? 'grayscale(1) brightness(1.25)' : 'none' }">
              <IsoAsset :type="item.type" :color="effColor(item)" :src="item.src" :name="item.name" />
            </div>
            <template v-if="item.id === selectedId">
              <div style="position:absolute;left:50%;top:-26px;width:1px;height:18px;background:var(--accent);transform:translateX(-50%);pointer-events:none" />
              <div title="Drag to rotate" :style="{ position: 'absolute', left: '50%', top: '-38px', width: '15px', height: '15px', marginLeft: '-8px', borderRadius: '50%', background: 'var(--panel)', border: '2px solid var(--accent)', cursor: 'grab', touchAction: 'none', zIndex: 5 }"
                @pointerdown.stop="onHandleDown($event, item, 'rotate')" @pointermove.stop="onHandleMove($event, item)" @pointerup.stop="onHandleUp" />
              <div title="Drag to resize" :style="{ position: 'absolute', right: '-9px', bottom: '-9px', width: '16px', height: '16px', borderRadius: '4px', background: 'var(--panel)', border: '2px solid var(--accent)', cursor: 'nwse-resize', touchAction: 'none', zIndex: 5 }"
                @pointerdown.stop="onHandleDown($event, item, 'resize')" @pointermove.stop="onHandleMove($event, item)" @pointerup.stop="onHandleUp" />
            </template>
          </div>
          </div>
        </div>
      </main>

      <aside style="width:264px;flex:none;background:var(--panel);border-left:1px solid var(--line);padding:14px;overflow:auto">
        <label>Camera — TheoTown style</label>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
          <button style="flex:1" @click="rotateCamera(-1)">⟲ Rotate</button>
          <div style="text-align:center;min-width:74px"><div style="font-weight:800">{{ CAM_DIRS[camDir] }}</div><div style="font-size:11px;color:var(--muted)">{{ camDir * 90 }}° view</div></div>
          <button style="flex:1" @click="rotateCamera(1)">Rotate ⟳</button>
        </div>
        <p style="font-size:12px;color:var(--muted);line-height:1.55;margin:0 0 18px">Fixed isometric angle, like TheoTown. Rotating turns the whole scene 90° on the grid — assets move to their rotated positions, mirror to show their other side, and layers re-sort by depth.</p>

        <label>Scene Colors</label>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px">
          <button v-for="p in THEME_PRESETS" :key="p.name" :class="{ active: bgColor === p.bg && mono === p.mono }" @click="applyTheme(p)">{{ p.name }}</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:12px">
          <div><label>Background</label><input v-model="bgColor" type="color"></div>
          <div><label>Grid</label><input v-model="gridColor" type="color"></div>
        </div>
        <button :class="{ active: mono }" style="width:100%;margin-bottom:12px" @click="mono = !mono">Blueprint ink: {{ mono ? 'ON' : 'OFF' }}</button>
        <div v-if="mono" style="margin-bottom:12px"><label>Ink color (all assets)</label><input v-model="inkColor" type="color"></div>
        <button :class="{ active: sceneFloor }" style="width:100%;margin-bottom:12px" @click="sceneFloor = !sceneFloor">Scene floor: {{ sceneFloor ? 'ON' : 'OFF' }}</button>
        <div v-if="sceneFloor" style="margin-bottom:18px"><label>Floor color</label><input v-model="floorColor" type="color"></div>
        <div style="border-top:1px solid var(--line);margin-bottom:16px" />

        <template v-if="selected">
          <label>Selected</label>
          <div style="font-weight:700;margin-bottom:12px">{{ selected.name }} <span style="color:var(--muted);font-weight:400;font-size:12px">{{ selected.type }}</span></div>
          <div v-if="selected.type !== 'image'" style="margin-bottom:12px"><label>Color</label><input v-model="selected.color" type="color"></div>
          <div style="margin-bottom:12px"><label>Size — per pixel</label>
            <div style="display:flex;gap:8px;align-items:center"><input v-model.number="selected.size" type="range" min="20" max="800" step="1" style="flex:1"><input v-model.number="selected.size" type="number" min="20" max="800" style="width:76px;flex:none"></div>
            <div style="font-size:11px;color:var(--muted);margin-top:4px">or drag the corner handle on the asset itself</div>
          </div>
          <div style="margin-bottom:12px"><label>Rotation — {{ selected.rotation }}°</label><input v-model.number="selected.rotation" type="range" min="-180" max="180"></div>
          <div style="margin-bottom:12px"><label>Opacity — {{ selected.opacity }}</label><input v-model.number="selected.opacity" type="range" min="0.1" max="1" step="0.05"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:12px">
            <div><label>X</label><input v-model.number="selected.x" type="number"></div>
            <div><label>Y</label><input v-model.number="selected.y" type="number"></div>
          </div>
          <div style="margin-bottom:12px"><label>Animation</label>
            <select v-model="selected.anim"><option v-for="a in ANIMS" :key="a" :value="a">{{ a }}</option></select>
          </div>
          <div v-if="selected.anim !== 'none'" style="margin-bottom:12px"><label>Duration — {{ selected.duration }}s</label><input v-model.number="selected.duration" type="range" min="0.4" max="8" step="0.2"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
            <button @click="moveLayer(1)">Bring fwd</button><button @click="moveLayer(-1)">Send back</button>
            <button @click="duplicateSelected">Duplicate</button><button class="danger" @click="removeSelected">Delete</button>
          </div>
        </template>
        <p v-else style="font-size:13px;color:var(--muted);line-height:1.6">No asset selected. Click an asset on the canvas to edit its color, size, rotation and animation.</p>
        <div style="margin-top:20px">
          <label>Layers — {{ items.length }}</label>
          <div v-for="(item, idx) in [...items].reverse()" :key="item.id" @click="selectedId = item.id"
            :style="{ display: 'flex', alignItems: 'center', gap: '9px', padding: '7px 9px', borderRadius: '9px', cursor: 'pointer', border: '1px solid', borderColor: item.id === selectedId ? 'var(--accent)' : 'transparent', background: item.id === selectedId ? 'var(--panel2)' : 'transparent' }">
            <div style="width:30px;height:30px;flex:none"><IsoAsset :type="item.type" :color="item.color" :src="item.src" :name="item.name" /></div>
            <div style="font-size:13px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{{ item.name }}</div>
            <div style="font-size:11px;color:var(--muted)">{{ item.anim !== 'none' ? item.anim : '' }}</div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
