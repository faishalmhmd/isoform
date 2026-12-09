<script setup lang="ts">
const props = defineProps<{ type: string, color: string, src?: string, name?: string }>()

function shade(hex: string, amt: number) {
  const n = hex.replace('#', '')
  const num = parseInt(n.length === 3 ? n.split('').map(c => c + c).join('') : n, 16)
  let r = (num >> 16) + amt, g = ((num >> 8) & 0xff) + amt, b = (num & 0xff) + amt
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b))
  return `rgb(${r},${g},${b})`
}
const top = computed(() => shade(props.color, 42))
const left = computed(() => shade(props.color, 0))
const right = computed(() => shade(props.color, -38))
</script>

<template>
  <img v-if="type === 'image'" :src="src" :alt="name || 'asset'" draggable="false" style="width:100%;height:100%;object-fit:contain;display:block">
  <svg v-else viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
    <template v-if="type === 'floor'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="left" stroke="rgba(255,255,255,.35)" stroke-width="1.5" />
    </template>
    <template v-else-if="type === 'cube'">
      <polygon points="60,0 120,30 60,60 0,30" :fill="top" />
      <polygon points="0,30 60,60 60,120 0,90" :fill="left" />
      <polygon points="60,60 120,30 120,90 60,120" :fill="right" />
    </template>
    <template v-else-if="type === 'tower'">
      <polygon points="60,4 96,22 60,40 24,22" :fill="top" />
      <polygon points="24,22 60,40 60,116 24,98" :fill="left" />
      <polygon points="60,40 96,22 96,98 60,116" :fill="right" />
    </template>
    <template v-else-if="type === 'slab'">
      <polygon points="60,30 120,60 60,90 0,60" :fill="top" />
      <polygon points="0,60 60,90 60,120 0,90" :fill="left" />
      <polygon points="60,90 120,60 120,90 60,120" :fill="right" />
    </template>
    <template v-else-if="type === 'pyramid'">
      <polygon points="60,30 0,90 60,120" :fill="left" />
      <polygon points="60,30 60,120 120,90" :fill="right" />
    </template>
    <template v-else-if="type === 'cylinder'">
      <path d="M15 32 v52 a45 20 0 0 0 90 0 V32" :fill="right" />
      <path d="M15 32 v52 a45 20 0 0 0 45 20 V12 a45 20 0 0 0 -45 20" :fill="left" opacity="0" />
      <path d="M15 32 v52 a45 20 0 0 0 45 20 V12 z" :fill="left" />
      <ellipse cx="60" cy="32" rx="45" ry="20" :fill="top" />
    </template>
    <template v-else-if="type === 'cone'">
      <polygon points="60,6 12,88 60,108" :fill="left" />
      <polygon points="60,6 60,108 108,88" :fill="right" />
      <ellipse cx="60" cy="88" rx="48" ry="20" :fill="top" opacity="0.45" />
    </template>
    <template v-else-if="type === 'sphere'">
      <circle cx="60" cy="62" r="44" :fill="left" />
      <ellipse cx="44" cy="44" rx="18" ry="12" :fill="top" opacity="0.75" transform="rotate(-25 44 44)" />
      <ellipse cx="60" cy="108" rx="34" ry="8" fill="#000" opacity="0.18" />
    </template>
    <template v-else-if="type === 'stairs'">
      <g>
        <polygon points="60,78 110,100 60,116 10,100" :fill="right" />
        <polygon points="10,84 60,100 60,116 10,100" :fill="left" />
        <polygon points="60,62 96,80 60,94 24,80" :fill="top" />
        <polygon points="24,80 60,94 60,106 24,92" :fill="left" />
        <polygon points="60,44 84,58 60,70 36,58" :fill="top" />
        <polygon points="36,58 60,70 60,84 36,72" :fill="right" />
      </g>
    </template>
    <template v-else>
      <polygon points="60,0 120,30 60,60 0,30" :fill="top" />
      <polygon points="0,30 60,60 60,120 0,90" :fill="left" />
      <polygon points="60,60 120,30 120,90 60,120" :fill="right" />
    </template>
  </svg>
</template>
