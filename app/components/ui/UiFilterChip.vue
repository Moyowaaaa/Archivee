<script setup lang="ts">
const props = defineProps<{
  active?: boolean
  /** Turns the chip into a toggle button ("×" affordance on active applied pills). */
  removable?: boolean
  label: string
}>()

const emit = defineEmits<{ click: [] }>()
</script>

<template>
  <button
    type="button"
    :aria-pressed="props.active"
    :class="
      cn(
        'pressable inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-[7px] text-xs-md transition-colors duration-150 ease-out',
        props.active
          ? 'bg-solid font-semibold text-on-solid'
          : 'border border-border bg-surface text-fg-secondary hover:border-fg-tertiary/50 hover:text-fg'
      )
    "
    @click="emit('click')"
  >
    {{ props.label }}
    <span v-if="props.removable" aria-hidden="true">×</span>
  </button>
</template>
