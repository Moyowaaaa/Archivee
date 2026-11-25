<script setup lang="ts">
defineProps<{
  icon: string
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-2 rounded-md border border-border bg-surface px-[26px] py-[26px] text-center">
    <Icon :name="icon" :size="26" class="mb-1 text-fg-tertiary" />
    <p class="text-base font-semibold text-fg">{{ title }}</p>
    <p v-if="description" class="max-w-[52ch] text-xs-md text-fg-secondary">{{ description }}</p>
    <slot />
  </div>
</template>
