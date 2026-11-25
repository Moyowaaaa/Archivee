<script setup lang="ts">
defineProps<{
  eyebrow?: string
  headline?: string
  sub?: string
}>()
</script>

<template>
  <div class="flex flex-col gap-2 px-7 py-1.5 max-md:px-4 max-md:py-1.5">
    <p v-if="eyebrow" class="text-xs-md text-fg-tertiary">{{ eyebrow }}</p>
    <h2 class="text-8xl font-semibold text-fg max-md:text-7xl">{{ headline }}</h2>
    <p v-if="sub" class="text-sm-md text-fg-secondary">{{ sub }}</p>
  </div>
</template>
