import { defineStore } from 'pinia'
import { ref } from 'vue'
import { sample, uid, type Item, type Connector, type View } from '~/lib/core'

// The serializable model (Isoflow's modelStore equivalent): views, the
// working items/connectors of the active view, and the scene settings.
export const useModelStore = defineStore('model', () => {
  const initial = sample()
  const views = ref<View[]>([{ id: uid(), name: 'Network Overview', items: initial.items, connectors: initial.connectors }])
  const activeViewId = ref(views.value[0].id)
  const items = ref<Item[]>(initial.items)
  const connectors = ref<Connector[]>(initial.connectors)
  // scene settings
  const bgColor = ref('#eceff4')
  const gridColor = ref('#aebdd6')
  const sceneFloor = ref(false)
  const floorColor = ref('#263069')
  const mono = ref(false)
  const inkColor = ref('#eaf6ff')
  const cornerRadius = ref(8)
  return { views, activeViewId, items, connectors, bgColor, gridColor, sceneFloor, floorColor, mono, inkColor, cornerRadius }
})
