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
const dark = computed(() => shade(props.color, -78))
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
    <template v-else-if="type === 'cloud'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <ellipse cx="42" cy="60" rx="20" ry="14" :fill="top" /><ellipse cx="63" cy="47" rx="25" ry="20" :fill="top" /><ellipse cx="83" cy="60" rx="18" ry="12" :fill="top" /><rect x="42" y="54" width="41" height="13" :fill="top" />
    </template>
    <template v-else-if="type === 'router'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <line x1="45" y1="63" x2="37" y2="33" :stroke="right" stroke-width="4" stroke-linecap="round" /><line x1="75" y1="63" x2="83" y2="33" :stroke="right" stroke-width="4" stroke-linecap="round" />
      <circle cx="37" cy="30" r="4" :fill="top" /><circle cx="83" cy="30" r="4" :fill="top" />
      <polygon points="60,60 102,76 60,92 18,76" :fill="top" /><polygon points="18,76 60,92 60,105 18,89" :fill="left" /><polygon points="60,92 102,76 102,89 60,105" :fill="right" />
      <circle cx="47" cy="90" r="2.4" fill="#fff" opacity="0.85" /><circle cx="60" cy="95" r="2.4" fill="#fff" opacity="0.85" /><circle cx="73" cy="90" r="2.4" fill="#fff" opacity="0.85" />
    </template>
    <template v-else-if="type === 'switch'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="60,52 105,72 60,92 15,72" :fill="top" /><polygon points="15,72 60,92 60,109 15,89" :fill="left" /><polygon points="60,92 105,72 105,89 60,109" :fill="right" />
      <circle cx="32" cy="83" r="2.4" fill="#fff" opacity="0.85" /><circle cx="44" cy="89" r="2.4" fill="#fff" opacity="0.85" /><circle cx="76" cy="89" r="2.4" fill="#fff" opacity="0.85" /><circle cx="88" cy="83" r="2.4" fill="#fff" opacity="0.85" />
    </template>
    <template v-else-if="type === 'firewall'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="60,34 97,51 60,68 23,51" :fill="top" /><polygon points="23,51 60,68 60,106 23,89" :fill="left" /><polygon points="60,68 97,51 97,89 60,106" :fill="right" />
      <g stroke="rgba(0,0,0,.28)" stroke-width="2"><line x1="23" y1="64" x2="60" y2="81" /><line x1="23" y1="77" x2="60" y2="94" /><line x1="97" y1="64" x2="60" y2="81" /><line x1="97" y1="77" x2="60" y2="94" /></g>
    </template>
    <template v-else-if="type === 'server'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="60,18 93,34 60,50 27,34" :fill="top" /><polygon points="27,34 60,50 60,110 27,94" :fill="left" /><polygon points="60,50 93,34 93,94 60,110" :fill="right" />
      <g stroke="rgba(0,0,0,.28)" stroke-width="2"><line x1="27" y1="54" x2="60" y2="70" /><line x1="27" y1="74" x2="60" y2="90" /><line x1="93" y1="54" x2="60" y2="70" /><line x1="93" y1="74" x2="60" y2="90" /></g>
      <circle cx="84" cy="63" r="2.6" fill="#8dffb0" /><circle cx="84" cy="83" r="2.6" fill="#8dffb0" />
    </template>
    <template v-else-if="type === 'storage'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <path d="M15 36 v48 a45 20 0 0 0 90 0 V36" :fill="right" /><path d="M15 36 v48 a45 20 0 0 0 45 20 V16 z" :fill="left" /><ellipse cx="60" cy="36" rx="45" ry="20" :fill="top" />
      <ellipse cx="60" cy="62" rx="45" ry="20" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2" />
    </template>
    <template v-else-if="type === 'desktop'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="32,26 88,12 88,56 32,70" :fill="left" /><polygon points="38,31 82,20 82,52 38,63" :fill="top" />
      <polygon points="54,70 66,68 66,86 54,88" :fill="right" /><polygon points="36,92 84,82 97,91 49,101" :fill="right" />
    </template>
    <template v-else-if="type === 'laptop'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="36,28 84,16 84,56 36,68" :fill="left" /><polygon points="41,33 79,24 79,52 41,61" :fill="top" />
      <polygon points="28,72 84,60 105,72 49,86" :fill="top" /><polygon points="49,86 105,72 105,80 49,94" :fill="right" />
    </template>
    <template v-else-if="type === 'wifi'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <g fill="none" :stroke="top" stroke-width="5" stroke-linecap="round"><path d="M40 60 A 28 28 0 0 1 80 60" /><path d="M49 71 A 16 16 0 0 1 71 71" /></g>
      <circle cx="60" cy="82" r="4.5" :fill="top" />
      <polygon points="60,88 88,100 60,110 32,100" :fill="left" />
    </template>
    <template v-else-if="type === 'camera'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="60,32 85,45 60,58 35,45" :fill="top" /><polygon points="35,45 60,58 60,84 35,71" :fill="left" /><polygon points="60,58 85,45 85,71 60,84" :fill="right" />
      <circle cx="72" cy="64" r="6" fill="rgba(0,0,0,.5)" />
    </template>
    <template v-else-if="type === 'printer'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="42,12 78,22 78,50 42,40" fill="#fff" opacity="0.92" />
      <polygon points="60,50 101,67 60,84 19,67" :fill="top" /><polygon points="19,67 60,84 60,101 19,84" :fill="left" /><polygon points="60,84 101,67 101,84 60,101" :fill="right" />
    </template>
    <template v-else-if="type === 'phone'">
      <polygon points="60,92 106,108 60,120 14,108" :fill="right" opacity="0.55" />
      <polygon points="60,16 79,27 60,38 41,27" :fill="top" /><polygon points="41,27 60,38 60,100 41,89" :fill="left" /><polygon points="60,38 79,27 79,89 60,100" :fill="right" />
      <polygon points="64,47 74,42 74,80 64,85" :fill="top" opacity="0.85" />
    </template>
    <template v-else-if="type === 'house'">
      <polygon points="10,64 60,86 60,118 10,96" :fill="left" /><polygon points="60,86 110,64 110,96 60,118" :fill="right" />
      <polygon points="60,10 0,64 60,86" :fill="top" /><polygon points="60,10 60,86 120,64" :fill="dark" />
      <polygon points="67,93 81,87 81,105 67,111" fill="rgba(0,0,0,.4)" />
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
