<script setup lang="ts">
import type { ViewMode } from '~/types/library'

const model = defineModel<ViewMode>({ default: 'grid' })

const options: { value: ViewMode; icon: string; label: string }[] = [
  { value: 'grid', icon: 'lucide:layout-grid', label: 'Grid view' },
  { value: 'list', icon: 'lucide:list', label: 'List view' }
]
</script>

<template>
  <div
    class="flex items-center gap-0.5 rounded-sm border border-border bg-surface p-[3px]"
    role="group"
    aria-label="View mode"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-label="option.label"
      :aria-pressed="model === option.value"
      :class="
        cn(
          'pressable flex items-center justify-center rounded-[5px] px-2 py-1.5 transition-colors duration-150 ease-out',
          model === option.value ? 'bg-sidebar text-fg' : 'text-fg-tertiary hover:text-fg'
        )
      "
      @click="model = option.value"
    >
      <Icon :name="option.icon" :size="15" />
    </button>
  </div>
</template>
