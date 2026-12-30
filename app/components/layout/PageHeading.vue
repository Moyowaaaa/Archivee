<script setup lang="ts">
defineProps<{
  eyebrow?: string
  headline?: string
  sub?: string
}>()
</script>

<template>
  <div class="flex items-start justify-between gap-4 px-7 py-1.5 max-md:flex-col max-md:px-4 max-md:py-1.5">
    <div class="flex min-w-0 flex-col gap-2">
      <p v-if="eyebrow" class="text-xs-md text-fg-tertiary">{{ eyebrow }}</p>
      <h2 class="text-8xl font-semibold text-fg max-md:text-7xl">{{ headline }}</h2>
      <p v-if="sub" class="text-sm-md text-fg-secondary">{{ sub }}</p>
    </div>
    <div v-if="$slots.action" class="shrink-0 pt-1 max-md:w-full">
      <slot name="action" />
    </div>
  </div>
</template>
