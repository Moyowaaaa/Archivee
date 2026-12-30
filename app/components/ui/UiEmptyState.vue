<script setup lang="ts">
defineProps<{
  icon: string
  title: string
  description?: string
  prominent?: boolean
}>()
</script>

<template>
  <div
    class="flex flex-col items-center text-center"
    :class="prominent
      ? 'gap-2.5 rounded-lg border border-border bg-surface px-6 py-12'
      : 'gap-2 rounded-md border border-border bg-surface px-[26px] py-[26px]'"
  >
    <Icon
      :name="icon"
      :size="prominent ? 30 : 26"
      class="text-fg-tertiary"
      :class="prominent ? '' : 'mb-1'"
    />
    <p :class="prominent ? 'text-lg font-semibold text-fg' : 'text-base font-semibold text-fg'">{{ title }}</p>
    <p
      v-if="description"
      :class="prominent ? 'w-full text-sm text-fg-secondary' : 'max-w-[52ch] text-xs-md text-fg-secondary'"
    >
      {{ description }}
    </p>
    <div v-if="$slots.default" class="flex flex-wrap items-center justify-center gap-2">
      <slot />
    </div>
  </div>
</template>
