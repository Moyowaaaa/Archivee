<script setup lang="ts">
import type { MediaKind } from '~/types/library'

const props = defineProps<{
  kind: MediaKind
  label: string
}>()

const tone = computed(() =>
  props.kind === 'video' ? 'red' : props.kind === 'thread' ? 'blue' : 'accent'
)
</script>

<template>
  <UiChip :tone="tone">{{ label }}</UiChip>
</template>
