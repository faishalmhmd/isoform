<script setup lang="ts">
import { Label, type LabelProps } from 'reka-ui'
import { cn } from '@/lib/utils'

const props = defineProps<LabelProps & { class?: string }>()
</script>

<template>
  <Label :for="props.for" :class="cn('text-xs font-medium uppercase tracking-wide text-muted-foreground block mb-1.5', props.class)">
    <slot />
  </Label>
</template>
