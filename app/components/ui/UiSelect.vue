<script setup lang="ts">
import {
  SelectContent,
  SelectItem,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport
} from 'reka-ui'

interface Option {
  value: string
  label: string
}

const props = defineProps<{
  options: Option[]
  placeholder?: string
  /** Renders as a bordered input with a chevron (dialog style) or a bare chip (topbar style). */
  variant?: 'input' | 'bare'
}>()

const model = defineModel<string | undefined>()
const selected = computed(() => props.options.find(o => o.value === model.value))
</script>

<template>
  <SelectRoot v-model="model">
    <SelectTrigger
      :class="
        cn(
          'group flex items-center justify-between gap-2 font-ui text-sm text-fg transition-colors focus:outline-none data-[placeholder]:text-fg-tertiary',
          variant === 'input'
            ? 'w-full rounded-sm border border-border bg-surface px-3 py-2.5'
            : 'gap-1.5 rounded-sm border border-border bg-surface px-3 py-2 text-sm'
        )
      "
    >
      <SelectValue :placeholder="placeholder ?? 'Select…'">
        <span v-if="selected">{{ selected.label }}</span>
      </SelectValue>
      <Icon name="lucide:chevron-down" :size="14" class="shrink-0 text-fg-tertiary" />
    </SelectTrigger>
    <SelectPortal>
      <SelectContent
        position="popper"
        :side-offset="4"
        class="z-50 min-w-[var(--reka-select-trigger-width)] animate-in fade-in-0 zoom-in-95 duration-150 rounded-md border border-border bg-surface p-1" style="transform-origin: var(--reka-select-content-transform-origin, top center)"
      >
        <SelectViewport>
          <SelectItem
            v-for="option in props.options"
            :key="option.value"
            :value="option.value"
            class="flex cursor-pointer items-center rounded-sm px-2.5 py-2 font-ui text-sm text-fg-secondary outline-none data-[highlighted]:bg-sidebar data-[highlighted]:text-fg"
          >
            {{ option.label }}
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
