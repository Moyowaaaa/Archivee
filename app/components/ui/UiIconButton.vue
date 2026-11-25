<script setup lang="ts">
defineProps<{
  icon: string
  label: string
  size?: number
  active?: boolean
}>()
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    :class="
      cn(
        'pressable inline-flex items-center justify-center rounded-sm p-1.5 transition-colors duration-150 ease-out',
        active ? 'bg-sidebar text-fg' : 'text-fg-tertiary hover:bg-sidebar hover:text-fg'
      )
    "
  >
    <Icon :name="icon" :size="size ?? 15" />
  </button>
</template>
