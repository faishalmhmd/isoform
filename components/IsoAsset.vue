<script setup lang="ts">
const props = defineProps<{ type: string, color: string, src?: string, name?: string, radius?: number }>()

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
const dark = computed(() => shade(props.color, -78))
</script>

<template>
  <img v-if="type === 'image'" :src="src" :alt="name || 'asset'" draggable="false" style="width:100%;height:100%;object-fit:contain;display:block">
  <svg v-else viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true" stroke-linejoin="round">
    <template v-if="type === 'floor'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="left" stroke="rgba(255,255,255,.35)" :stroke-width="Math.max(1.5, (radius || 0) * 0.4)" />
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
      <path d="M15 32 v52 a45 22 0 0 0 90 0 V32" :fill="right" />
      <path d="M15 32 v52 a45 22 0 0 0 45 22 V10 z" :fill="left" />
      <ellipse cx="60" cy="32" rx="45" ry="22" :fill="top" />
    </template>
    <template v-else-if="type === 'cone'">
      <polygon points="60,6 12,84 60,108" :fill="left" />
      <polygon points="60,6 60,108 108,84" :fill="right" />
      <ellipse cx="60" cy="84" rx="48" ry="24" :fill="top" opacity="0.45" />
    </template>
    <template v-else-if="type === 'sphere'">
      <circle cx="60" cy="62" r="44" :fill="left" />
      <ellipse cx="44" cy="44" rx="18" ry="12" :fill="top" opacity="0.75" transform="rotate(-25 44 44)" />
      <ellipse cx="60" cy="108" rx="34" ry="8" fill="#000" opacity="0.18" />
    </template>
    <template v-else-if="type === 'zone'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="left" fill-opacity="0.32" :stroke="left" stroke-opacity="0.65" stroke-width="1.5" stroke-dasharray="5 3" stroke-linejoin="round" />
    </template>
    <template v-else-if="type === 'cloud'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <ellipse cx="42" cy="60" rx="20" ry="14" :fill="top" /><ellipse cx="63" cy="47" rx="25" ry="20" :fill="top" /><ellipse cx="83" cy="60" rx="18" ry="12" :fill="top" /><rect x="42" y="54" width="41" height="13" :fill="top" />
    </template>
    <template v-else-if="type === 'router'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <line x1="45" y1="58" x2="37" y2="30" :stroke="right" stroke-width="4" stroke-linecap="round" /><line x1="75" y1="58" x2="83" y2="30" :stroke="right" stroke-width="4" stroke-linecap="round" />
      <circle cx="37" cy="27" r="4" :fill="top" /><circle cx="83" cy="27" r="4" :fill="top" />
      <polygon points="60,54 102,75 60,96 18,75" :fill="top" /><polygon points="18,75 60,96 60,108 18,87" :fill="left" /><polygon points="60,96 102,75 102,87 60,108" :fill="right" />
      <circle cx="40" cy="90" r="2.4" fill="#fff" opacity="0.85" /><circle cx="80" cy="90" r="2.4" fill="#fff" opacity="0.85" />
    </template>
    <template v-else-if="type === 'switch'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="60,50 104,72 60,94 16,72" :fill="top" /><polygon points="16,72 60,94 60,110 16,88" :fill="left" /><polygon points="60,94 104,72 104,88 60,110" :fill="right" />
      <circle cx="32" cy="84" r="2.4" fill="#fff" opacity="0.85" /><circle cx="44" cy="90" r="2.4" fill="#fff" opacity="0.85" /><circle cx="76" cy="90" r="2.4" fill="#fff" opacity="0.85" /><circle cx="88" cy="84" r="2.4" fill="#fff" opacity="0.85" />
    </template>
    <template v-else-if="type === 'firewall'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="60,32 98,51 60,70 22,51" :fill="top" /><polygon points="22,51 60,70 60,108 22,89" :fill="left" /><polygon points="60,70 98,51 98,89 60,108" :fill="right" />
      <g stroke="rgba(0,0,0,.28)" stroke-width="2"><line x1="22" y1="64" x2="60" y2="83" /><line x1="22" y1="77" x2="60" y2="96" /><line x1="98" y1="64" x2="60" y2="83" /><line x1="98" y1="77" x2="60" y2="96" /></g>
    </template>
    <template v-else-if="type === 'server'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="60,16 92,32 60,48 28,32" :fill="top" /><polygon points="28,32 60,48 60,110 28,94" :fill="left" /><polygon points="60,48 92,32 92,94 60,110" :fill="right" />
      <g stroke="rgba(0,0,0,.28)" stroke-width="2"><line x1="28" y1="53" x2="60" y2="69" /><line x1="28" y1="74" x2="60" y2="90" /><line x1="92" y1="53" x2="60" y2="69" /><line x1="92" y1="74" x2="60" y2="90" /></g>
      <circle cx="83" cy="62" r="2.6" fill="#8dffb0" /><circle cx="83" cy="82" r="2.6" fill="#8dffb0" />
    </template>
    <template v-else-if="type === 'storage'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <path d="M15 36 v48 a45 22 0 0 0 90 0 V36" :fill="right" /><path d="M15 36 v48 a45 22 0 0 0 45 22 V14 z" :fill="left" /><ellipse cx="60" cy="36" rx="45" ry="22" :fill="top" />
      <ellipse cx="60" cy="62" rx="45" ry="22" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2" />
    </template>
    <template v-else-if="type === 'desktop'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="32,26 88,12 88,56 32,70" :fill="left" /><polygon points="38,31 82,20 82,52 38,63" :fill="top" />
      <polygon points="54,70 66,68 66,86 54,88" :fill="right" /><polygon points="36,92 84,82 97,91 49,101" :fill="right" />
    </template>
    <template v-else-if="type === 'laptop'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="36,28 84,16 84,56 36,68" :fill="left" /><polygon points="41,33 79,24 79,52 41,61" :fill="top" />
      <polygon points="28,72 84,60 105,72 49,86" :fill="top" /><polygon points="49,86 105,72 105,80 49,94" :fill="right" />
    </template>
    <template v-else-if="type === 'wifi'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <g fill="none" :stroke="top" stroke-width="5" stroke-linecap="round"><path d="M40 60 A 28 28 0 0 1 80 60" /><path d="M49 71 A 16 16 0 0 1 71 71" /></g>
      <circle cx="60" cy="82" r="4.5" :fill="top" />
      <polygon points="60,86 90,101 60,116 30,101" :fill="left" />
    </template>
    <template v-else-if="type === 'camera'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="60,32 84,44 60,56 36,44" :fill="top" /><polygon points="36,44 60,56 60,82 36,70" :fill="left" /><polygon points="60,56 84,44 84,70 60,82" :fill="right" />
      <circle cx="71" cy="62" r="6" fill="rgba(0,0,0,.5)" />
    </template>
    <template v-else-if="type === 'printer'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="42,12 78,22 78,50 42,40" fill="#fff" opacity="0.92" />
      <polygon points="60,48 100,68 60,88 20,68" :fill="top" /><polygon points="20,68 60,88 60,102 20,82" :fill="left" /><polygon points="60,88 100,68 100,82 60,102" :fill="right" />
    </template>
    <template v-else-if="type === 'phone'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="60,15 82,26 60,37 38,26" :fill="top" /><polygon points="38,26 60,37 60,100 38,89" :fill="left" /><polygon points="60,37 82,26 82,89 60,100" :fill="right" />
      <polygon points="64,46 74,41 74,80 64,85" :fill="top" opacity="0.85" />
    </template>
    <template v-else-if="type === 'house'">
      <polygon points="10,66 60,91 60,118 10,93" :fill="left" /><polygon points="60,91 110,66 110,93 60,118" :fill="right" />
      <polygon points="60,8 4,68 60,94" :fill="top" /><polygon points="60,8 60,94 116,68" :fill="dark" />
      <polygon points="67,97 81,90 81,107 67,114" fill="rgba(0,0,0,.4)" />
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
