<script setup lang="ts">
const props = defineProps<{ type: string, color: string, src?: string, name?: string, radius?: number, bw?: number, bs?: string }>()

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
      <polygon points="60,60 120,90 60,120 0,90" :fill="left" fill-opacity="0.32" :stroke="left" stroke-opacity="0.65" :stroke-width="bw ?? 1.5" :stroke-dasharray="bs === 'solid' ? undefined : bs === 'dotted' ? '0.1 4' : '5 3'" stroke-linecap="round" stroke-linejoin="round" />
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
    <template v-else-if="type === 'warehouse'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="12,64 60,88 60,114 12,90" :fill="left" />
      <polygon points="60,88 108,64 108,90 60,114" :fill="right" />
      <polygon points="12,64 60,40 36,34" :fill="left" />
      <polygon points="12,64 36,34 84,58 60,88" :fill="top" />
      <polygon points="60,40 108,64 84,58 36,34" :fill="dark" />
      <polygon points="108,64 60,88 84,58" :fill="left" />
      <polygon points="26,77 46,87 46,99 26,89" fill="rgba(0,0,0,.35)" />
      <polygon points="74,88 100,74 100,94 74,108" fill="rgba(0,0,0,.45)" />
      <g stroke="rgba(255,255,255,.35)" stroke-width="1.5"><line x1="74" y1="94" x2="100" y2="80" /><line x1="74" y1="101" x2="100" y2="87" /></g>
    </template>
    <template v-else-if="type === 'person'">
      <ellipse cx="60" cy="110" rx="20" ry="6" fill="#000" opacity="0.18" />
      <polygon points="52,76 59,76 58,107 51,107" :fill="dark" />
      <polygon points="61,76 68,76 69,107 62,107" :fill="dark" />
      <polygon points="50,103 59,103 59,108 50,108" fill="#1f2438" />
      <polygon points="61,103 70,103 70,108 61,108" fill="#1f2438" />
      <polygon points="45,46 38,50 42,77 49,75" :fill="right" />
      <polygon points="75,46 82,50 78,77 71,75" :fill="right" />
      <circle cx="41" cy="78" r="3" fill="#f0c297" /><circle cx="79" cy="78" r="3" fill="#f0c297" />
      <path d="M47 45 Q46 37 55 37 L65 37 Q74 37 73 45 L71 79 L49 79 Z" :fill="left" />
      <polygon points="56,34 64,34 64,40 56,40" fill="#e0aa76" />
      <circle cx="60" cy="27" r="10.5" fill="#f0c297" />
      <path d="M49.5 26 a10.5 10.5 0 0 1 21 0 z" :fill="dark" />
    </template>
    <template v-else-if="type === 'forklift'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="81,83.5 100,93 100,96.5 81,87" :fill="dark" opacity="0.55" />
      <polygon points="88,87 107,96.5 107,100 88,90.5" :fill="dark" />
      <polygon points="8,68 48,48 76,62 36,82" :fill="top" />
      <polygon points="8,68 36,82 36,98 8,84" :fill="left" />
      <polygon points="36,82 76,62 76,78 36,98" :fill="right" />
      <polygon points="12,72 28,80 28,94 12,86" :fill="dark" opacity="0.45" />
      <circle cx="22" cy="92" r="6" :fill="dark" /><circle cx="62" cy="88" r="6.5" :fill="dark" />
      <polygon points="24,60 40,52 46,57 30,65" :fill="dark" />
      <g :stroke="dark" stroke-width="3"><line x1="14" y1="66" x2="14" y2="42" /><line x1="46" y1="48" x2="46" y2="24" /><line x1="70" y1="60" x2="70" y2="36" /><line x1="36" y1="80" x2="36" y2="56" /></g>
      <polygon points="14,42 46,24 70,36 36,56" :fill="left" fill-opacity="0.18" :stroke="dark" stroke-width="2.5" />
      <polygon points="78,12 83,14 83,84 78,82" :fill="dark" />
      <polygon points="86,16 92,19 92,90 86,87" :fill="dark" />
      <polygon points="78,26 92,33 92,38 78,31" :fill="dark" />
      <polygon points="78,46 92,53 92,58 78,51" :fill="dark" />
      <polygon points="78,66 92,73 92,78 78,71" :fill="dark" />
    </template>
    <template v-else-if="type === 'truck'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <circle cx="28" cy="88" r="7" :fill="dark" /><circle cx="62" cy="90" r="7" :fill="dark" /><circle cx="98" cy="79" r="6.5" :fill="dark" />
      <polygon points="10,36 58,12 94,30 46,54" :fill="top" />
      <polygon points="10,36 46,54 46,96 10,78" :fill="left" />
      <polygon points="46,54 94,30 94,72 46,96" :fill="right" />
      <line x1="70" y1="42" x2="70" y2="84" stroke="rgba(0,0,0,.18)" stroke-width="2.5" />
      <line x1="46" y1="66" x2="94" y2="42" stroke="rgba(255,255,255,.25)" stroke-width="3" />
      <polygon points="68,58 100,42 112,48 80,64" :fill="top" />
      <polygon points="68,58 80,64 80,86 68,80" :fill="left" />
      <polygon points="80,64 112,48 112,70 80,86" :fill="right" />
      <polygon points="84,63 108,51 108,61 84,73" :fill="top" opacity="0.9" />
      <polygon points="71,61 78,65 78,73 71,69" :fill="top" opacity="0.8" />
      <polygon points="104,68 112,64 112,70 104,74" fill="#ffe9a8" />
    </template>
    <template v-else-if="type === 'rack'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <line x1="60" y1="64" x2="60" y2="8" :stroke="dark" stroke-width="4.5" />
      <g :stroke="right" stroke-width="4"><line x1="60" y1="37" x2="14" y2="58" /><line x1="60" y1="37" x2="106" y2="58" /><line x1="60" y1="10" x2="14" y2="31" /><line x1="60" y1="10" x2="106" y2="31" /></g>
      <polygon points="26,47 40,40 54,47 40,54" :fill="top" />
      <polygon points="26,47 40,54 40,70 26,63" :fill="left" />
      <polygon points="40,54 54,47 54,63 40,70" :fill="right" />
      <polygon points="66,24 80,17 94,24 80,31" :fill="top" />
      <polygon points="66,24 80,31 80,45 66,38" :fill="left" />
      <polygon points="80,31 94,24 94,38 80,45" :fill="right" />
      <polygon points="24,66 38,59 52,66 38,73" :fill="top" />
      <polygon points="24,66 38,73 38,85 24,78" :fill="left" />
      <polygon points="38,73 52,66 52,78 38,85" :fill="right" />
      <g :stroke="left" stroke-width="5"><line x1="14" y1="85" x2="60" y2="106" /><line x1="60" y1="106" x2="106" y2="85" /><line x1="14" y1="58" x2="60" y2="79" /><line x1="60" y1="79" x2="106" y2="58" /><line x1="14" y1="31" x2="60" y2="52" /><line x1="60" y1="52" x2="106" y2="31" /></g>
      <line x1="106" y1="70" x2="66" y2="26" :stroke="dark" stroke-width="2" opacity="0.5" />
      <g :stroke="dark" stroke-width="4.5"><line x1="14" y1="85" x2="14" y2="29" /><line x1="106" y1="85" x2="106" y2="29" /><line x1="60" y1="106" x2="60" y2="50" /></g>
    </template>
    <template v-else-if="type === 'pallet'">
      <polygon points="4,88 60,62 116,88 60,114" :fill="top" />
      <polygon points="4,88 60,114 60,120 4,94" :fill="left" />
      <polygon points="60,114 116,88 116,94 60,120" :fill="right" />
      <g stroke="rgba(0,0,0,.2)" stroke-width="2"><line x1="23" y1="79" x2="23" y2="97" /><line x1="97" y1="81" x2="97" y2="95" /></g>
      <polygon points="34,58 60,45 86,58 60,71" :fill="top" />
      <polygon points="34,58 60,71 60,95 34,82" :fill="left" />
      <polygon points="60,71 86,58 86,82 60,95" :fill="right" />
      <line x1="60" y1="45" x2="60" y2="71" stroke="rgba(0,0,0,.25)" stroke-width="2" />
    </template>
    <template v-else-if="type === 'boxes'">
      <polygon points="14,66 48,49 82,66 48,83" :fill="top" />
      <polygon points="14,66 48,83 48,107 14,90" :fill="left" />
      <polygon points="48,83 82,66 82,90 48,107" :fill="right" />
      <polygon points="62,76 86,64 108,76 86,88" :fill="top" />
      <polygon points="62,76 86,88 86,106 62,94" :fill="left" />
      <polygon points="86,88 108,76 108,94 86,106" :fill="right" />
      <polygon points="36,36 62,23 88,36 62,49" :fill="top" />
      <polygon points="36,36 62,49 62,66 36,53" :fill="left" />
      <polygon points="62,49 88,36 88,53 62,66" :fill="right" />
      <g stroke="rgba(0,0,0,.22)" stroke-width="2"><line x1="48" y1="49" x2="48" y2="83" /><line x1="62" y1="23" x2="62" y2="49" /></g>
    </template>
    <template v-else-if="type === 'container'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <polygon points="6,52 66,22 114,46 54,76" :fill="top" />
      <polygon points="6,52 54,76 54,104 6,80" :fill="left" />
      <polygon points="54,76 114,46 114,74 54,104" :fill="right" />
      <g stroke="rgba(0,0,0,.16)" stroke-width="3">
        <line x1="16" y1="57" x2="16" y2="85" /><line x1="26" y1="62" x2="26" y2="90" /><line x1="36" y1="67" x2="36" y2="95" /><line x1="46" y1="72" x2="46" y2="100" />
        <line x1="64" y1="71" x2="64" y2="99" /><line x1="76" y1="65" x2="76" y2="93" /><line x1="88" y1="59" x2="88" y2="87" /><line x1="100" y1="53" x2="100" y2="81" />
      </g>
    </template>
    <template v-else-if="type === 'barrel'">
      <polygon points="60,60 120,90 60,120 0,90" :fill="right" opacity="0.45" :stroke="right" :stroke-width="(radius || 0) * 0.4" />
      <path d="M22 42 v42 a38 19 0 0 0 76 0 V42" :fill="right" />
      <path d="M22 42 v42 a38 19 0 0 0 38 19 V23 z" :fill="left" />
      <ellipse cx="60" cy="42" rx="38" ry="19" :fill="top" />
      <ellipse cx="60" cy="62" rx="38" ry="19" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2.5" />
      <ellipse cx="60" cy="80" rx="38" ry="19" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2.5" />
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
