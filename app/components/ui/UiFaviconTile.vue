<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    domain: string
    size?: 20 | 22 | 28 | 30
    variant?: 'square' | 'circle'
  }>(),
  { size: 30, variant: 'square' }
)

const color = computed(() => faviconColorFor(props.domain))
const letter = computed(() => props.domain.charAt(0).toUpperCase())
const radius = computed(() =>
  props.variant === 'circle' ? '9999px' : `${Math.round(props.size * 0.23)}px`
)
const fontSize = computed(() => `${Math.round(props.size * 0.43)}px`)
</script>

<template>
  <span
    class="flex shrink-0 items-center justify-center overflow-hidden font-ui font-bold text-white"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      backgroundColor: color,
      borderRadius: radius,
      fontSize
    }"
    aria-hidden="true"
  >{{ letter }}</span>
</template>
