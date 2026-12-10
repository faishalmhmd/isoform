import { defineStore } from 'pinia'
import { ref } from 'vue'

// Ephemeral UI state (Isoflow's uiStateStore equivalent): selection, tool
// mode, camera (zoom + orientation) and playback — never persisted.
export const useUiStore = defineStore('ui', () => {
  const selectedId = ref<string | null>(null)
  const selectedConnId = ref<string | null>(null)
  const mode = ref<'move' | 'connect'>('move')
  const connectSource = ref<string | null>(null)
  const ctx = ref<{ kind: 'item' | 'conn', id: string, x: number, y: number } | null>(null)
  const playing = ref(true)
  const showGrid = ref(true)
  const zoom = ref(1)
  const camDir = ref(0)
  return { selectedId, selectedConnId, mode, connectSource, ctx, playing, showGrid, zoom, camDir }
})
